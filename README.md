# PR Whisperer

AI that predicts what code reviewers will say before you submit your PR. Paste your diff + PR description and get instant feedback on likely comments, questions, and improvements.

## Features

- **AI Code Review Prediction**: Get realistic reviewer comments before submitting
- **Severity Levels**: Blocking issues, nitpicks, suggestions, and questions
- **Overall Verdict**: LGTM, Needs Changes, or Request Changes
- **Actionable Improvements**: Specific suggestions to improve your PR
- **Sample Data**: Click "Load Sample" to try it instantly

## How to Run

### Prerequisites
- Node.js 18+ installed

### Local Setup

1. Clone the repo:
   ```bash
   git clone https://github.com/sundaiclaw/prwhisperer.git
   cd prwhisperer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set environment variables:
   ```bash
   export OPENROUTER_API_KEY=your_openrouter_api_key
   export OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   export OPENROUTER_MODEL=openrouter/free
   ```

4. Run the server:
   ```bash
   npm start
   ```

5. Open http://localhost:3000 in your browser

## Tech Stack

- Node.js + Express
- OpenRouter AI for review prediction
- Vanilla JS frontend

## Build on Sundai Club on March 22, 2026
  
Sundai Project: https://www.sundai.club
