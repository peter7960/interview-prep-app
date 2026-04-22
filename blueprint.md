# Interview Preparation App Blueprint

## Overview

This document outlines the architecture and implementation of the Interview Preparation application. The application allows users to interact with an AI-powered chatbot that acts as a technical interviewer for different software engineering roles, providing a unique and engaging interview practice experience. The application supports multiple, independent chat threads for each interviewer persona.

## Features & Design

### Core Functionality
- **AI-Powered Interviewers:** The application uses the Groq API (`llama-3.3-70b-versatile` model) to generate chat responses. The AI adopts various technical interviewer roles (e.g., Junior Frontend Developer, Full Stack Developer), each with a unique tone and specialized technical domain defined by a "system prompt".
- **Dynamic Interviewer Switching:** Users can switch between different technical interviewers seamlessly from a sidebar.
- **Multi-Threaded Conversations:** Each role has multiple conversation threads, allowing for organized and contextual discussions.
- **Chat History:** Conversations are saved to a MongoDB database and can be retrieved, allowing users to review their interview practice sessions.

### Frontend
- **Component-Based Architecture:** The UI is built with React and Next.js, using a component-based architecture.
    - `app/page.tsx`: The main page, managing the overall application state, including the active persona, the list of threads, the active thread, and the messages for that thread.
    - `components/Sidebar.tsx`: Lists available personas for selection. It also displays the conversation threads for the active persona and includes a control to start a new chat.
    - `components/ChatArea.tsx`: The main chat interface, displaying messages and the input form for a selected thread.
    - `components/VoiceInput.tsx`: A component for voice-to-text input, which can be controlled by its parent component.
- **State Management:** The application uses React's `useState` and `useEffect` hooks for state management.
    - State is centralized in `app/page.tsx`.
    - When a persona is selected, the application fetches all associated threads.
    - If no threads exist for a persona, a new one is created and selected automatically.
    - When a thread is selected, its message history is fetched and displayed.
- **Styling:** The application uses Tailwind CSS for a modern, responsive, and visually appealing design.
- **Voice-to-Text Input:**
    - Utilizes the browser's native `SpeechRecognition` API for voice transcription.
    - Features a microphone icon that provides visual feedback during recording (pulsing red color).
    - The transcription language is set to 'en-IN' to better handle Indian English accents.
    - Transcribed text is appended to the input field, allowing users to review and edit before sending.
- **Text-to-Speech (TTS) Auto-Play:**
    - Utilizes the browser's native `SpeechSynthesis` API to naturally read AI responses aloud.
    - Captures an Indian English male voice (like 'Siri Indian' or 'Rishi') based on standard system availability.
    - Includes a global 'AutoPlay' toggle to easily disable/enable the feature.
    - UI adapted to characterize each AI message, adding character-specific 'Play' and 'Stop' icons directly above bubbles (inspired by character.ai).
- **User Experience Enhancements:**
    - The chat view automatically scrolls to the most recent message.
    - The UI includes loading indicators to provide feedback during AI response generation.
    - **Keyboard Shortcuts:**
        - **Enter to Send:** Pressing `Enter` in the chat input sends the message.
        - **Shift+Enter:** Creates a new line in the text area.
        - **Cmd/Ctrl+M:** Toggles the microphone for voice input.

### Backend
- **API Routes:** Next.js API routes are used to handle server-side logic.
    - `/api/threads`: 
        - `POST`: Creates a new chat thread for a given persona.
        - `GET`: Retrieves all threads for a specific persona.
    - `/api/history`: 
        - `GET`: Fetches the chat history for a selected thread (`threadId`).
    - `/api/chat`: 
        - `POST`: Handles chat message processing, interacts with the Groq API, and saves the conversation to the database within a specific thread. It also generates a title for new threads.
- **Database:** MongoDB is used for data persistence, accessed via Mongoose. A cached database connection (`lib/db.ts`) is implemented for improved performance.
- **Data Models:**
    - `Thread`: Defines the schema for conversation threads, including `persona`, `title`, and `createdAt`.
    - `Message`: Defines the schema for chat messages, including `role`, `content`, `persona`, `createdAt`, and a `threadId` to link it to a `Thread`.

## Implementation Plan

### Current Change: Interview Preparation Conversion
- Replace the famous personas with software engineering interviewers.
- Update UI components to showcase the new Interview Preparation branding.
- Write tailored prompts for each interviewer persona to ask technical questions and evaluate candidate responses effectively.

### Completed
- **Frontend Multi-Thread Implementation:**
    - **State Management (`app/page.tsx`):**
        - Added `threads` and `activeThreadId` state.
        - Implemented `useEffect` hooks to fetch threads when the persona changes and to fetch messages when the active thread changes.
        - Added logic to automatically create a new thread if a persona has no existing threads.
    - **Sidebar UI (`components/Sidebar.tsx`):**
        - Updated the sidebar to display a list of conversation threads for the selected persona.
        - Added a "+ New Chat" button to allow users to create new threads.
    - **Chat Area (`components/ChatArea.tsx`):**
        - Modified the chat area to pass the `activeThreadId` in the API request body when sending a message.
- **Backend Multi-Thread Implementation:**
    - Created the `Thread` model (`lib/models/Thread.ts`).
    - Updated the `Message` model (`lib/models/Message.ts`) to include a `threadId`, linking messages to threads.
    - Implemented the `/api/threads` API for creating and retrieving threads.
    - Updated the `/api/history` API to fetch messages based on `threadId`.
    - Updated the `/api/chat` API to associate messages with a `threadId` and to automatically generate a 3-word title for new threads using the Groq API.
- **State Management Refactor:** Centralized state in `app/page.tsx` to fix a bug where the chat area did not update correctly when switching personas.
- **Chat History:** Implemented fetching and displaying chat history for each persona.
- **Voice-to-Text Feature:**
    - Created the `VoiceInput.tsx` component with browser-native speech recognition.
    - Integrated the voice component into the `ChatArea.tsx`.
    - Added TypeScript interfaces to ensure type safety for the Speech Recognition API.
    - Implemented auto-scrolling of the chat window.
- **Keyboard Shortcuts:**
    - Implemented "Enter to Send" and "Shift+Enter for new line" functionality in the chat input.
    - Added a global "Cmd/Ctrl+M" shortcut to toggle the voice input microphone.
    - Refactored the `VoiceInput` component using `forwardRef` and `useImperativeHandle` to allow parent components to trigger its functions.
