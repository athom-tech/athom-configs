---
layout: default
---

<section class="intro">
  <h1>Install ESPHome Firmware</h1>
  <p>Install ESPHome on your Athom device over USB.</p>
</section>

<section class="installer" aria-label="Firmware installer" data-index-url="firmware/versions.json">
  <ol class="steps" role="list" aria-label="Installation progress">
    <li aria-current="step"><span aria-hidden="true">1</span> Device</li>
    <li><span aria-hidden="true">2</span> Firmware</li>
    <li><span aria-hidden="true">3</span> Install</li>
  </ol>

  <section class="step" id="device-step" aria-labelledby="device-heading">
    <div class="step-body">
      <h2 id="device-heading" tabindex="-1">Choose your device</h2>
      <p class="step-description">Match your model and variant.</p>

      <div class="message" id="index-state">
        <p id="index-status" role="status">Loading available devices…</p>
        <button type="button" class="button button-secondary" id="retry-index" hidden>Retry</button>
      </div>

      <div class="device-picker" id="device-picker" hidden>
        <label class="search-field">
          <span class="visually-hidden">Search devices</span>
          <input id="device-search" type="search" placeholder="Search models or files" autocomplete="off" spellcheck="false">
        </label>
        <p class="device-count" id="device-count" role="status"></p>

        <fieldset class="device-options" id="device-options">
          <legend class="visually-hidden">Available devices</legend>
          <ul class="device-list" id="device-list" role="list"></ul>
        </fieldset>

        <div class="message" id="empty-search" hidden>
          <p>Try a different model name or filename.</p>
          <button type="button" class="button button-secondary" id="clear-search">Clear search</button>
        </div>
      </div>
    </div>

    <div class="step-actions">
      <button type="button" class="button button-primary" id="device-next" disabled>Continue</button>
    </div>
  </section>

  <section class="step" id="firmware-step" aria-labelledby="firmware-heading" hidden>
    <div class="step-body">
      <h2 id="firmware-heading" tabindex="-1">Choose a firmware version</h2>
      <p class="step-description" id="firmware-device"></p>

      <label class="version-field" for="version-select">ESPHome version</label>
      <select id="version-select" class="version-select"></select>
      <p class="step-description"><a href="https://github.com/athom-tech/athom-configs/releases">Download firmware manually from GitHub Releases</a></p>
    </div>

    <div class="step-actions">
      <button type="button" class="button button-secondary" id="firmware-back">Back</button>
      <button type="button" class="button button-primary" id="firmware-next">Continue</button>
    </div>
  </section>

  <section class="step" id="install-step" aria-labelledby="install-heading" hidden>
    <div class="step-body">
      <h2 id="install-heading" tabindex="-1">Connect and install</h2>
      <p class="step-description">Connect with a USB data cable. Keep it connected during installation.</p>

      <dl class="firmware-summary">
        <div>
          <dt>Device</dt>
          <dd id="install-device"></dd>
          <dd class="device-filename" id="install-filename"></dd>
        </div>
        <div>
          <dt>ESPHome version</dt>
          <dd id="install-version"></dd>
        </div>
      </dl>
    </div>

    <div class="step-actions">
      <button type="button" class="button button-secondary" id="install-back">Back</button>
      <p class="tool-status" id="tool-status" role="status" hidden></p>
      <esp-web-install-button id="install-button" hidden>
        <button type="button" slot="activate" class="button button-primary" disabled>Connect &amp; install</button>
        <span slot="unsupported" class="tool-status" role="status">Use a browser with Web Serial support, such as desktop Chrome or Edge.</span>
        <span slot="not-allowed" class="tool-status" role="status">Open this page over HTTPS to use the installer.</span>
      </esp-web-install-button>
    </div>
  </section>
</section>

<template id="device-option">
  <li>
    <label class="device-option">
      <input type="radio" name="device">
      <span><span class="device-name"></span><span class="device-filename"></span></span>
    </label>
  </li>
</template>
<noscript><p class="noscript-message">Enable JavaScript to use the firmware installer.</p></noscript>
<script type="module" src="assets/js/installer.js"></script>
