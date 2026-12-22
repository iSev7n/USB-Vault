export async function unlockVault(pin) {
  return window.vaultAPI.unlockVault(pin);
}

export async function createVault(pin, confirmation) {
  return window.vaultAPI.createVault(pin, confirmation);
}

export async function vaultExists() {
  return window.vaultAPI.vaultExists();
}

export async function usbStatus() {
  return window.vaultAPI.usbStatus();
}