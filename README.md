# CHOPPER — Personal Assistant

A Jarvis-inspired personal assistant built with React + Vite. Dark HUD interface, arc-reactor core, voice input/output, chat powered by the Claude API, and a task/reminder system — all running client-side in your browser.

## Features

- Boot-up sequence and Jarvis-style HUD (arc-reactor orb, scanline, corner brackets)
- Voice input (Web Speech API) and spoken replies (auto-picks a deeper "Jarvis-style" voice)
- Personalized greetings by name and time of day
- Chat history and tasks persisted across sessions (localStorage)
- Task list with reminders that speak and post to chat when due
- Bring-your-own Anthropic API key (stored only in your browser)

## Getting started

```bash
npm install
npm run dev
```

Open the app, click **API KEY**, and paste an Anthropic API key (`sk-ant-...`) to enable chat. The key is stored only in your browser's localStorage and sent only to `api.anthropic.com`.

## Build

```bash
npm run build
```

## Notes

- Voice input requires Chrome or Edge (Web Speech API support).
- Reminders fire while the browser tab is open.
