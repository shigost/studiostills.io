# Blog Drafts & Autosave System - User Guide

## Overview
Your blog editor now has comprehensive draft management, autosave functionality, and post scheduling capabilities.

## Key Features

### 1. **Autosave Functionality**
- **Automatic saving**: Your work is automatically saved when you click outside of any input field (onBlur event)
- **Visual indicator**: See "Saving..." or "Last saved X minutes ago" at the top of the editor
- **No manual saves needed**: You can continue writing without worrying about losing your work
- **Smart saves**: Only saves when there's actual content (title or content present)

### 2. **Draft Management**
- **View Drafts**: Click "My Drafts" button in the main Insights header to see all your drafts and scheduled posts
- **Two tabs**:
  - **Drafts**: Work-in-progress articles not yet published
  - **Scheduled**: Articles set to publish at a future date/time
- **Quick access**: Click any draft card to continue editing
- **Status tracking**: See when each draft was last updated

### 3. **Publishing Options**
When editing an article, you have three publishing options:

#### Save Draft (Manual)
- Click "Save Draft" button to manually save your current work
- Keeps the post as a draft (not visible to public)
- Can return to edit anytime

#### Publish Now
- Click "Publish Now" to immediately make the article live
- Article appears on your public Insights page
- Sets publish date to current time

#### Schedule for Later
- Select a future date and time using the datetime picker
- Click "Schedule Post" to queue the article
- Post will automatically publish at the scheduled time
- See confirmation message with scheduled publish time
- Scheduled posts appear in the "Scheduled" tab in drafts view

### 4. **Admin-Only Access**
- Only you (alyssa@studiostills.io) can:
  - See the "My Drafts" button
  - Create new articles
  - Edit existing articles
  - View draft posts
  - Schedule posts

## Workflow Examples

### Creating a New Article
1. Click "New Article" button
2. Start typing - autosave kicks in automatically
3. Click outside any field to trigger an autosave
4. Continue editing - each field blur saves your work
5. When ready, choose:
   - "Save Draft" to keep working later
   - "Schedule Post" to set future publish time
   - "Publish Now" to make it live immediately

### Editing a Draft
1. Click "My Drafts" in the header
2. Click on any draft card
3. Make your changes (autosaves as you work)
4. Publish when ready

### Scheduling Content
1. Write your article
2. Scroll to "Publishing Options" section
3. Select date and time (must be in the future)
4. Click "Schedule Post"
5. Post will auto-publish at that time
6. View all scheduled posts in the "Scheduled" tab

## Technical Details

### Autosave Behavior
- Triggers on `onBlur` events (when you click outside an input)
- Applies to: Title, Slug, Excerpt, Cover Image, Category, Tags, Content
- Creates a new post on first save (if starting from scratch)
- Updates existing post on subsequent saves
- Shows "Saving..." during save operation
- Shows "Last saved X ago" after successful save

### Data Structure
Each post now includes:
- `status`: 'draft' | 'scheduled' | 'published'
- `scheduledFor`: ISO date string (null for drafts/published)
- `published`: boolean (true only when live)
- `publishedAt`: timestamp when published
- `updatedAt`: last modification timestamp

### Automatic Publishing
- Backend checks scheduled posts on each request
- If scheduled time has passed, automatically publishes the post
- Updates status from 'scheduled' to 'published'
- Sets `publishedAt` to the originally scheduled time

## Security
- All draft and scheduling features are protected by admin-only access
- Backend validates user email (alyssa@studiostills.io) for all write operations
- Drafts and scheduled posts are not visible to public visitors
- Only published posts (`published: true`) appear on the public Insights page

## Tips
- Don't worry about clicking "Save" constantly - autosave has you covered
- Use drafts to prepare multiple articles ahead of time
- Schedule posts to maintain consistent publishing cadence
- Preview your articles before publishing to check formatting
- The "Last saved" indicator helps you know your work is safe
