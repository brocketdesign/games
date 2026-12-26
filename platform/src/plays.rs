//! How many times each game has been played. Kept in memory and written to plays.json on the Railway volume.
use std::{collections::{BTreeMap, HashMap}, fs, path::{Path, PathBuf}, sync::Mutex, time::{Duration, Instant}};

/// The same visitor starting the same game again within this time is still one play.
const SAME_PLAY: Duration = Duration::from_secs(10 * 60);

#[derive(Default)]
struct Tally {
    counts: BTreeMap<String, u64>,
    /// (address, game) and when it last counted. Never written to disk.
    recent: HashMap<(String, String), Instant>,
}

pub struct Plays {
    /// None: counts are lost when the server restarts.
    file: Option<PathBuf>,
    tally: Mutex<Tally>,
}

impl Plays {
    /// A file that exists but can't be read is an error, so a bad start never overwrites real counts with zeros.
    pub fn load(dir: Option<&Path>) -> Result<Self, String> {
        let file = dir.map(|d| d.join("plays.json"));
        let counts = match &file {
            Some(f) if f.exists() => {
                let text = fs::read_to_string(f).map_err(|e| format!("{}: {e}", f.display()))?;
                serde_json::from_str(&text).map_err(|e| format!("{}: {e}", f.display()))?
            }
            _ => BTreeMap::new(),
        };
        Ok(Self { file, tally: Mutex::new(Tally { counts, ..Default::default() }) })
    }

    pub fn of(&self, slug: &str) -> u64 {
        self.tally.lock().unwrap().counts.get(slug).copied().unwrap_or(0)
    }

    pub fn add(&self, slug: &str, ip: &str) {
        let mut t = self.tally.lock().unwrap();
        t.recent.retain(|_, at| at.elapsed() < SAME_PLAY);
        if t.recent.insert((ip.into(), slug.into()), Instant::now()).is_some() { return }
        *t.counts.entry(slug.into()).or_default() += 1;
        if let Some(f) = &self.file {
            // Write beside it and swap, so a crash halfway never leaves a broken file.
            let new = f.with_extension("new");
            let saved = serde_json::to_vec(&t.counts).map_err(std::io::Error::from).and_then(|b| fs::write(&new, b)).and_then(|()| fs::rename(&new, f));
            if let Err(e) = saved { eprintln!("Play counts not saved to {}: {e}", f.display()) }
        }
    }
}

/// "1 play", "1,234 plays", "12.3K plays", "4.5M plays"
pub fn label(n: u64) -> String {
    let short = |unit: u64, name: &str| {
        let tenths = n / (unit / 10);
        if tenths % 10 == 0 { format!("{}{name}", tenths / 10) } else { format!("{}.{}{name}", tenths / 10, tenths % 10) }
    };
    let count = match n {
        0..1_000 => n.to_string(),
        1_000..10_000 => format!("{},{:03}", n / 1_000, n % 1_000),
        10_000..1_000_000 => short(1_000, "K"),
        _ => short(1_000_000, "M"),
    };
    format!("{count} {}", if n == 1 { "play" } else { "plays" })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn labels() {
        for (n, want) in [(1, "1 play"), (999, "999 plays"), (1_034, "1,034 plays"), (10_000, "10K plays"), (12_390, "12.3K plays"), (999_999, "999.9K plays"), (4_500_000, "4.5M plays")] {
            assert_eq!(label(n), want);
        }
    }

    #[test]
    fn counts_survive_a_restart_and_a_bad_file_is_not_overwritten() {
        let dir = std::env::temp_dir().join(format!("ufoops-plays-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let p = Plays::load(Some(&dir)).unwrap();
        p.add("a", "1.1.1.1"); p.add("a", "1.1.1.1"); p.add("a", "2.2.2.2"); p.add("b", "1.1.1.1");
        let p = Plays::load(Some(&dir)).unwrap();
        assert_eq!((p.of("a"), p.of("b"), p.of("c")), (2, 1, 0));
        fs::write(dir.join("plays.json"), "{oops").unwrap();
        assert!(Plays::load(Some(&dir)).is_err());
        fs::remove_dir_all(&dir).unwrap();
    }
}
