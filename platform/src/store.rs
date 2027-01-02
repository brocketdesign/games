//! Small JSON files on the Railway volume: the play counts and the votes.
use serde::{Serialize, de::DeserializeOwned};
use std::{fs, path::Path};

/// A file that exists but can't be read is an error, so a bad start never overwrites real numbers with zeros.
pub fn load<T: DeserializeOwned + Default>(file: Option<&Path>) -> Result<T, String> {
    match file {
        Some(f) if f.exists() => {
            let text = fs::read_to_string(f).map_err(|e| format!("{}: {e}", f.display()))?;
            serde_json::from_str(&text).map_err(|e| format!("{}: {e}", f.display()))
        }
        _ => Ok(T::default()),
    }
}

/// Writes beside the file and swaps, so a crash halfway never leaves a broken one.
pub fn save<T: Serialize>(file: Option<&Path>, data: &T) {
    let Some(f) = file else { return };
    let new = f.with_extension("new");
    let saved = serde_json::to_vec(data).map_err(std::io::Error::from).and_then(|b| fs::write(&new, b)).and_then(|()| fs::rename(&new, f));
    if let Err(e) = saved { eprintln!("{} not saved: {e}", f.display()) }
}
