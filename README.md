# PetroScanMTL ⛽

> 🛑 **Project Status: Archived / Proof of Concept**
> This project was initially started to build a modern React application for tracking gas prices in the Montreal area by integrating a real-time data API. During development, I realized that the Quebec government already provides an excellent, fully-featured official platform for this exact purpose.
> 
> Instead of reinventing the wheel, I have decided to halt development and archive this repository. If you are looking for accurate and up-to-date gas prices across the province, I highly recommend checking out the official **[Régie Essence Québec](https://regieessencequebec.ca)** platform, as it is already a very well-developed and reliable tool!
>
> This repository now serves as a **Proof of Concept (PoC)** and a learning exercise demonstrating my ability to set up a clean React architecture and work with modern frontend tooling.


## 💡 Background & Objective
The original goal of **PetroScanMTL** was to provide a fast, clean, and intuitive mobile-first interface to display fuel data consumed from an external API. 

While the application will not be fully developed or released to production, building its foundation was a valuable practical exercise in software architecture, API integration planning, and modern web development.


## 🚀 Tech Stack
* **Frontend Framework:** [React](https://reactjs.org/)
* **Build Tool & Bundler:** [Vite](https://vitejs.dev/)
* **Language:** JavaScript (ES6+)
* **Styling:** Standard CSS


## 📂 Project Structure
Here is the visual architecture of the project:

   ```text
   PetroScanMTL/
   ├── public/
   │   └── gas-pump.ico
   ├── src/
   │   ├── components/      # Reusable UI elements
   │   ├── hooks/           # Custom React hooks
   │   ├── services/        # External API calls & data fetching
   │   ├── App.jsx          # Root component
   │   ├── index.css        # Global styles
   │   ├── main.jsx         # Application entry point
   │   └── utils.js         # Helper functions
   ├── index.html
   ├── package.json
   └── vite.config.js
   ```


## 🛠️ Running Locally (For Educational Purposes)

If you wish to explore the codebase or run the foundational setup locally, follow these steps:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Khoyazone/PetroScanMTL.git
   ```

2. **Navigate to the project directory:**
   ```Bash
   cd PetroScanMTL
   ```

3. **Install the dependencies:**
   ```Bash
   npm install
   ```

4. **Run the development server:**
   ```Bash
   npm run dev
   ```


## 🤝 Contributing
As this project is officially archived and serves strictly as a personal learning milestone, it is no longer actively maintained. Pull requests and issues are not currently being reviewed.

