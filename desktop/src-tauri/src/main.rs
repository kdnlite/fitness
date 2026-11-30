// KDN for Windows: a small window that opens kdnfitness.com (KDN Fitness) or the Gym Manager.
// Links to WhatsApp and other sites open in the normal browser through the opener plugin.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("error while running KDN");
}
