const installer = document.querySelector(".installer");
const steps = [...installer.querySelectorAll(".step")];
const progress = [...installer.querySelectorAll(".steps li")];

const indexState = document.querySelector("#index-state");
const indexStatus = document.querySelector("#index-status");
const retryIndex = document.querySelector("#retry-index");
const search = document.querySelector("#device-search");
const devicePicker = document.querySelector("#device-picker");
const deviceOptions = document.querySelector("#device-options");
const deviceList = document.querySelector("#device-list");
const deviceCount = document.querySelector("#device-count");
const emptySearch = document.querySelector("#empty-search");
const deviceNext = document.querySelector("#device-next");
const firmwareDevice = document.querySelector("#firmware-device");
const versionSelect = document.querySelector("#version-select");
const installDevice = document.querySelector("#install-device");
const installFilename = document.querySelector("#install-filename");
const installVersion = document.querySelector("#install-version");
const installButton = document.querySelector("#install-button");
const activateButton = installButton.querySelector('[slot="activate"]');
const toolStatus = document.querySelector("#tool-status");

const deviceOption = document.querySelector("#device-option");

let devices = [];
let latestVersion;
let selectedDevice;
let selectedVersion;
let webToolsLoad;

function formatDeviceName(id) {
  return id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildDeviceCatalog(index) {
  const byId = new Map();

  // Pages provides releases in reverse publication order.
  for (const { version, devices: releaseDevices } of index.versions) {
    for (const { id, name, yaml, manifest } of releaseDevices || []) {
      if (!byId.has(id)) {
        byId.set(id, new Map());
      }
      byId.get(id).set(version, {
        name: name || formatDeviceName(id),
        yaml: yaml || `${id}.yaml`,
        manifest: manifest || `firmware/${version}/${id}.manifest.json`
      });
    }
  }

  const catalog = Array.from(byId, ([id, versions]) => {
    const defaultVersion = versions.has(index.latest) ? index.latest : versions.keys().next().value;
    const { name, yaml } = versions.get(defaultVersion);
    const searchTerms = Array.from(versions.values(), ({ name, yaml }) => `${name} ${yaml}`);
    return {
      id,
      name,
      yaml,
      versions,
      defaultVersion,
      searchable: [id, ...searchTerms].join(" ").toLowerCase()
    };
  });

  const byName = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  return catalog.sort((first, second) => byName.compare(first.name, second.name));
}

function renderDevices() {
  const query = search.value.trim().toLowerCase();
  const matches = devices.filter((device) => device.searchable.includes(query));
  const options = matches.map((device) => {
    const row = deviceOption.content.firstElementChild.cloneNode(true);
    const radio = row.querySelector("input");
    radio.value = device.id;
    radio.checked = device === selectedDevice;
    row.querySelector(".device-name").textContent = device.name;
    row.querySelector(".device-filename").textContent = device.yaml;
    return row;
  });

  deviceList.replaceChildren(...options);
  deviceList.scrollTop = 0;
  deviceOptions.hidden = options.length === 0;
  emptySearch.hidden = options.length > 0;
  deviceCount.textContent = options.length === 0
    ? "No matching devices"
    : `${options.length} ${options.length === 1 ? "device" : "devices"}`;
  deviceNext.disabled = !matches.includes(selectedDevice);
}

async function loadIndex(restoreFocus = false) {
  retryIndex.disabled = true;
  indexStatus.textContent = "Loading available devices…";

  try {
    const response = await fetch(installer.dataset.indexUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Firmware index returned ${response.status}`);
    }

    const index = await response.json();
    const catalog = buildDeviceCatalog(index);
    if (!catalog.length) {
      throw new Error("Firmware index has no devices");
    }

    devices = catalog;
    latestVersion = index.latest;
    indexState.hidden = true;
    devicePicker.hidden = false;
    renderDevices();
    if (restoreFocus) {
      search.focus();
    }
  } catch {
    indexStatus.textContent = "Couldn’t load the firmware catalog. Check your connection and try again.";
    retryIndex.disabled = false;
    retryIndex.hidden = false;
    if (restoreFocus) {
      retryIndex.focus();
    }
  }
}

function showStep(activeIndex) {
  for (const [index, step] of steps.entries()) {
    const active = index === activeIndex;
    step.hidden = !active;
    progress[index].toggleAttribute("data-complete", index < activeIndex);
    if (active) {
      progress[index].setAttribute("aria-current", "step");
    } else {
      progress[index].removeAttribute("aria-current");
    }
  }

  if (activeIndex !== 2) {
    activateButton.disabled = true;
    installButton.removeAttribute("manifest");
  }
  steps[activeIndex].querySelector("h2").focus();
}

function showFirmwareStep() {
  firmwareDevice.textContent = selectedDevice.name;
  versionSelect.replaceChildren(...Array.from(selectedDevice.versions.keys(), (version) => {
    const label = version === latestVersion ? `${version} (Latest)` : version;
    return new Option(label, version);
  }));
  versionSelect.value = selectedVersion;
  showStep(1);
}

function loadWebTools() {
  if (!webToolsLoad) {
    toolStatus.textContent = "Loading the USB installer…";
    toolStatus.hidden = false;
    webToolsLoad = import("https://unpkg.com/esp-web-tools@10/dist/web/install-button.js?module")
      .then(() => {
        if (!customElements.get("esp-web-install-button")) {
          throw new Error("ESP Web Tools did not register its install button");
        }
        toolStatus.hidden = true;
        installButton.hidden = false;
        activateButton.disabled = !installButton.hasAttribute("manifest");
      })
      .catch(() => {
        toolStatus.textContent = "Couldn’t load the USB installer. Reload the page and try again.";
      });
  }
}

function showInstallStep() {
  const firmware = selectedDevice.versions.get(selectedVersion);
  installDevice.textContent = firmware.name;
  installFilename.textContent = firmware.yaml;
  installVersion.textContent = selectedVersion;
  installButton.setAttribute("manifest", firmware.manifest);
  activateButton.disabled = installButton.hidden;
  showStep(2);
  loadWebTools();
}

search.addEventListener("input", renderDevices);
document.querySelector("#clear-search").addEventListener("click", () => {
  search.value = "";
  renderDevices();
  search.focus();
});
retryIndex.addEventListener("click", () => loadIndex(true));

deviceList.addEventListener("change", (event) => {
  const device = devices.find(({ id }) => id === event.target.value);
  if (device !== selectedDevice) {
    selectedDevice = device;
    selectedVersion = device.defaultVersion;
  }
  deviceNext.disabled = false;
});

deviceNext.addEventListener("click", showFirmwareStep);
versionSelect.addEventListener("change", () => { selectedVersion = versionSelect.value; });
document.querySelector("#firmware-back").addEventListener("click", () => showStep(0));
document.querySelector("#firmware-next").addEventListener("click", showInstallStep);
document.querySelector("#install-back").addEventListener("click", () => showStep(1));

loadIndex();
