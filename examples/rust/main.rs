// Rust — egui / iced / Slint / Tauri. Tokens: dist/tokens/rust/nexui_tokens.rs
mod nexui_tokens;
use nexui_tokens::{light, radius, spacing};

fn main() {
    println!("primary={} radius={} space4={}", light::PRIMARY, radius::MD, spacing::S4);
    // egui: ui.style_mut().spacing.item_spacing = egui::vec2(spacing::S2, spacing::S2);
}
