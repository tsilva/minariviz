<p align="center">
  <img src="./logo.png" alt="minariviz" width="420" />
  <br />
  <!-- repo-tagline:start -->
  <strong>🔬 Explore and visualize Minari offline reinforcement learning datasets 📊</strong>
  <!-- repo-tagline:end -->
</p>

<p align="center">
  <a href="https://github.com/tsilva/minariviz/actions/workflows/ci.yml?query=branch%3Amain"><img src="https://img.shields.io/github/actions/workflow/status/tsilva/minariviz/ci.yml?branch=main&amp;label=CI" alt="CI workflow status on main" /></a>
  <a href="https://github.com/tsilva/minariviz/actions/workflows/production-delivery.yml?query=branch%3Amain"><img src="https://img.shields.io/github/actions/workflow/status/tsilva/minariviz/production-delivery.yml?branch=main&amp;label=Deploy" alt="Production delivery workflow status on main" /></a>
  <a href="https://github.com/tsilva/minariviz/blob/main/.github/workflows/ci.yml"><img src="https://img.shields.io/badge/Node.js%20tested-24-blue" alt="Tested with Node.js 24" /></a>
  <a href="https://github.com/tsilva/minariviz/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT license" /></a>
</p>

[Live Demo](https://minariviz.tsilva.eu/)

minariviz helps reinforcement-learning researchers browse Minari datasets and
inspect recorded observations in the browser.

## Try it

Open the live demo, search the catalog, and select a dataset. Choose the
observation viewer to step through rendered frames and rewards from downloaded
episodes. The first load may take a minute while the service wakes up or
downloads data.

The catalog's static charts and statistics are illustrative. The observation
viewer displays actual episode data.

For local development and observation downloads, follow the
[setup and API guide](docs/observations.md). See
[production delivery](docs/production-delivery.md) for deployment.

## License

[MIT License](LICENSE).
