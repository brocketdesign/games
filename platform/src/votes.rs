//! Votes for the next game. Every browser has one vote and can move it. Kept in memory and written to votes.json on the Railway volume.
use crate::{content::Soon, store};
use std::{collections::{BTreeMap, HashMap}, path::{Path, PathBuf}, sync::Mutex, time::{Duration, Instant}};

/// How many new voters one address may bring in a day. A family shares an address; a script wants hundreds.
const NEW_VOTERS: u32 = 5;
const DAY: Duration = Duration::from_secs(24 * 3600);

#[derive(Default)]
struct Box {
    /// Random browser number -> game. A vote for a game that has been made since stays here but no longer counts.
    votes: BTreeMap<String, String>,
    /// Address -> start of its day and new voters since. Never written to disk.
    recent: HashMap<String, (Instant, u32)>,
}

pub struct Votes {
    /// None: votes are lost when the server restarts.
    file: Option<PathBuf>,
    inner: Mutex<Box>,
}

#[derive(Debug, PartialEq)]
pub enum Refused { BadVoter, TooMany }

impl Votes {
    pub fn load(dir: Option<&Path>) -> Result<Self, String> {
        let file = dir.map(|d| d.join("votes.json"));
        let votes = store::load(file.as_deref())?;
        Ok(Self { file, inner: Mutex::new(Box { votes, ..Default::default() }) })
    }

    /// The caller checks that the game exists.
    pub fn cast(&self, voter: &str, slug: &str, ip: &str) -> Result<(), Refused> {
        if voter.len() != 32 || !voter.bytes().all(|b| b.is_ascii_hexdigit()) { return Err(Refused::BadVoter) }
        let mut b = self.inner.lock().unwrap();
        match b.votes.get(voter) {
            Some(v) if v == slug => return Ok(()),
            Some(_) => {}
            None => {
                b.recent.retain(|_, (since, _)| since.elapsed() < DAY);
                let (_, n) = b.recent.entry(ip.into()).or_insert((Instant::now(), 0));
                if *n >= NEW_VOTERS { return Err(Refused::TooMany) }
                *n += 1;
            }
        }
        b.votes.insert(voter.into(), slug.into());
        store::save(self.file.as_deref(), &b.votes);
        Ok(())
    }

    /// Votes per game, in the order of the list.
    pub fn count(&self, soon: &[Soon]) -> Vec<usize> {
        let b = self.inner.lock().unwrap();
        soon.iter().map(|g| b.votes.values().filter(|v| **v == g.slug).count()).collect()
    }
}

pub fn label(n: usize) -> String {
    match n { 0 => "No votes yet".into(), 1 => "1 vote".into(), _ => format!("{n} votes") }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn soon() -> Vec<Soon> {
        ["a", "b"].map(|s| Soon { slug: s.into(), name: s.into(), line: String::new() }).into()
    }
    fn voter(n: u32) -> String { format!("{n:032x}") }

    #[test]
    fn one_vote_each_and_it_can_move() {
        let v = Votes::load(None).unwrap();
        for slug in ["a", "a", "b"] { v.cast(&voter(1), slug, "1.1.1.1").unwrap() }
        v.cast(&voter(2), "b", "1.1.1.1").unwrap();
        assert_eq!(v.count(&soon()), [0, 2]);
        assert_eq!(v.cast("me", "a", "1.1.1.1"), Err(Refused::BadVoter));
    }

    #[test]
    fn one_address_cannot_stuff_the_box_but_can_still_change_its_mind() {
        let v = Votes::load(None).unwrap();
        for n in 0..NEW_VOTERS { v.cast(&voter(n), "a", "1.1.1.1").unwrap() }
        assert_eq!(v.cast(&voter(99), "a", "1.1.1.1"), Err(Refused::TooMany));
        v.cast(&voter(0), "b", "1.1.1.1").unwrap();
        v.cast(&voter(99), "a", "2.2.2.2").unwrap();
        assert_eq!(v.count(&soon()), [5, 1]);
    }

    #[test]
    fn votes_survive_a_restart_and_a_bad_file_is_not_overwritten() {
        let dir = std::env::temp_dir().join(format!("ufoops-votes-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        Votes::load(Some(&dir)).unwrap().cast(&voter(1), "b", "1.1.1.1").unwrap();
        assert_eq!(Votes::load(Some(&dir)).unwrap().count(&soon()), [0, 1]);
        std::fs::write(dir.join("votes.json"), "{oops").unwrap();
        assert!(Votes::load(Some(&dir)).is_err());
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
