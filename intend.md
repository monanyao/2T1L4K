# 2 Truths, 1 Lie for Kids: Product Intent

## Vision
Create a fun, educational, mobile-first **2 Truths, 1 Lie** game that helps parents and caregivers turn everyday commutes into enjoyable moments of discovery with children.

The game will be a lightweight static web application hosted on **GitHub Pages**, accessible directly from a mobile browser without installation or an account.

## Problem to Solve
Traveling with children can involve waiting, boredom, and limited opportunities for meaningful interaction. Many mobile games entertain but do not encourage curiosity or conversation.

This game should offer quick, age-appropriate rounds that entertain children while helping them learn interesting facts about subjects they already enjoy.

## Target Users
- **Children:** Players across different age groups, with content adapted to their reading level, knowledge, and interests.
- **Parents and caregivers:** People traveling with children on trains, buses, trams, or other commutes who want an easy activity to play together.
- **Families playing together:** Groups that want short, conversational trivia challenges without complicated setup.

### Proposed Age Groups
These are initial design assumptions and can be adjusted after testing:
- **Ages 4–6:** Very short statements, simple vocabulary, visual support, and optional adult reading.
- **Ages 7–9:** Short facts and familiar concepts, with straightforward explanations.
- **Ages 10–12:** More surprising facts, moderate difficulty, and richer explanations.
- **Ages 13+:** More challenging claims and nuanced explanations.

## Core Game Concept
Each round presents **three statements about a selected topic**:
- Two statements are true.
- One statement is false.

The player chooses the statement they believe is the lie. The game reveals the correct answer and provides a brief, child-friendly explanation of why it is false, along with interesting context about the true statements when useful.

The emphasis is on **curiosity and learning**, not just getting answers right.

## Key Experience Principles
1. **Mobile-first:** Designed for small screens, touch interaction, and one-handed use where practical.
2. **Instant play:** Start a round in a few taps, without sign-in, registration, or onboarding friction.
3. **Short sessions:** Useful for a 2-minute wait or a 20-minute commute; stop and resume naturally.
4. **Choice and agency:** Let children choose topics they care about and change them easily.
5. **Age-appropriate learning:** Match language, subject matter, and difficulty to the selected age group.
6. **Positive feedback:** Celebrate curiosity and explain mistakes without shaming or harsh penalties.
7. **Shared play:** Make it easy for a parent to read aloud, discuss answers, and play with a child.
8. **Accessible and calm:** Large touch targets, readable typography, strong contrast, minimal distraction, and no reliance on sound.
9. **Safe by default:** Avoid inappropriate material, unnecessary personal data, ads, and external distractions.

## Topics and Content
Offer a varied, expandable set of child-friendly topics, such as:
- Animals and nature
- Space and planets
- Dinosaurs and prehistoric life
- Science and inventions
- Geography and countries
- History and famous discoveries
- Food and the human body
- Sports and games
- Technology and everyday objects
- Mixed surprises

Topic availability and question complexity should reflect the selected age group. Children should be able to play a single topic or a mixed-topic mode.

### Content Quality Requirements
Every question must:
- Contain exactly **two factually correct statements and one false statement**.
- Have one unambiguous answer, avoiding disputed or context-dependent claims.
- Use clear language suitable for the chosen age group.
- Include a short explanation that teaches something useful or surprising.
- Avoid trick wording, stereotypes, frightening content, and unnecessarily sensitive topics.
- Be fact-checked against reliable sources before publication.
- Avoid repeating recently played questions within a session when enough content is available.

Content should be stored in maintainable structured files, such as JSON, separate from application code. A suggested question record includes `id`, `topic`, `ageGroup`, `statements`, `lieIndex`, `explanation`, and optional `sources` and `difficulty` fields.

## Core User Journey
1. **Open:** Parent or child opens the GitHub Pages URL on a phone.
2. **Choose age group:** Select the child's age range.
3. **Choose interests:** Select one or more topics, or choose Surprise Me.
4. **Play:** Read three statements and tap the one believed to be false.
5. **Learn:** See whether the answer was correct and read a short, engaging explanation.
6. **Continue:** Tap Next Round, change topics, or end the session at any time.

## MVP Scope
### Must Have
- Responsive, mobile-first static website.
- Age-group selection.
- Topic selection and mixed-topic mode.
- Three clearly separated, tappable statements per round.
- Answer reveal with correct/incorrect feedback and an educational explanation.
- Next-round flow with randomized questions and statement order.
- A starter collection of reviewed questions across several topics and age groups.
- No account requirement, backend, or collection of personal information.
- Deployable to GitHub Pages.

### Nice to Have After MVP
- Optional score and streak tracking without making mistakes feel punitive.
- Short-session modes, such as 5 or 10 rounds.
- Favorites or replayable topic packs.
- Optional read-aloud support using browser capabilities.
- Offline play through a Progressive Web App (PWA) service worker.
- Language options and localization.
- Gentle animations and optional sound effects, both respecting accessibility preferences.
- Parent mode for reviewing topics or selecting difficulty.

## Technical Intent
- **Hosting:** GitHub Pages.
- **Architecture:** Static client-side web app with no server-side dependency for gameplay.
- **Content:** Version-controlled JSON files or equivalent static assets.
- **Frontend:** Lightweight HTML, CSS, and JavaScript; use a framework only if it materially improves maintainability.
- **Performance:** Keep initial downloads small and interactions responsive on typical mobile connections.
- **Responsive design:** Prioritize portrait phone layouts while supporting tablets and desktop browsers.
- **Persistence:** If needed, store non-sensitive preferences locally in the browser, with an easy way to reset them.
- **Privacy:** No child profiles, analytics identifiers, or personal-data collection in the MVP.
- **Deployment:** Automated or documented build and publishing workflow compatible with GitHub Pages, including correct asset paths for a project repository.

## Accessibility and Usability
- Use semantic HTML and keyboard-operable controls.
- Aim for WCAG 2.2 AA where applicable.
- Provide generous touch targets and clear selected states.
- Do not rely on color alone to communicate correct and incorrect answers.
- Avoid time limits by default; commuters may be interrupted.
- Keep essential gameplay usable without audio.
- Respect reduced-motion preferences.
- Make feedback easy to understand for children who are still learning to read.

## Success Criteria
The first release is successful when:
- A child can choose an age group and topic and start playing in a few taps.
- Each round is understandable, answerable, and educational for its intended age group.
- The experience works smoothly on common mobile screen sizes.
- A family can complete several rounds during a short commute without sign-in or setup.
- The question collection can be expanded without changing the game logic.
- The app can be deployed and served entirely through GitHub Pages.

## Non-Goals for the First Release
- Multiplayer accounts, leaderboards, or social networking.
- In-app purchases, advertising, or monetization.
- Real-time multiplayer synchronization.
- User-generated public questions without moderation.
- Complex gamification that distracts from learning.
- A backend, database, or mandatory internet API for basic gameplay.

## Product Direction
Build a simple, delightful learning companion for family travel: **pick an age, pick a topic, spot the lie, learn something new, and play again.**

Prioritize quality of questions, child-friendly explanations, and frictionless mobile play over feature complexity.
