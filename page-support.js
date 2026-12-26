import { getSite } from "./site.js";

// If an update address has been published in site.json, show it in the update answer.
export default async function () {
  const slot = document.getElementById("update-address");
  if (!slot) return;
  try {
    const { updateAddress } = await getSite();
    if (typeof updateAddress === "string" && updateAddress.startsWith("https://")) {
      slot.hidden = false;
      slot.querySelector("code").textContent = updateAddress;
    }
  } catch (err) {
    console.error("CallerTune site: update address not shown.", err);
  }
}
