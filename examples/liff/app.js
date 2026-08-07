const statusEl = document.querySelector("#status");
const profileEl = document.querySelector("#profile");
const nameEl = document.querySelector("#display-name");
const pictureEl = document.querySelector("#picture");
const liffId = document.querySelector('meta[name="liff-id"]')?.content;

async function main() {
  if (!liffId || liffId === "YOUR_LIFF_ID") {
    throw new Error("Set your LIFF ID in the meta tag before running this example.");
  }

  await liff.init({ liffId });

  if (!liff.isLoggedIn() && !liff.isInClient()) {
    liff.login();
    return;
  }

  const profile = await liff.getProfile();
  nameEl.textContent = profile.displayName;
  if (profile.pictureUrl) {
    pictureEl.src = profile.pictureUrl;
    pictureEl.hidden = false;
  }
  profileEl.hidden = false;
  statusEl.textContent = "LIFF initialized.";
}

main().catch((error) => {
  console.error("LIFF initialization failed", error);
  statusEl.textContent = "LIFF initialization failed. Check the console and LIFF settings.";
});
