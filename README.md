# WasteLens AI website

This folder is a complete static website. It does not require npm, a build command or an internet connection.

## Open it on your computer

1. Keep all files and the `assets` folder together.
2. Double-click `index.html`.
3. Click **Try the AI** to open `classify.html`.

The classifier works in demo mode until your model API is connected.

## Upload it to GitHub Pages

1. Create a new GitHub repository.
2. Upload every file and the entire `assets` folder to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then save.

## Connect the real AI model

Open `classifier.js` and find:

```js
const API_ENDPOINT = "";
```

Replace it with your public HTTPS model endpoint:

```js
const API_ENDPOINT = "https://your-api.example.com/predict";
```

The page sends a `POST` request using `multipart/form-data` with the uploaded file in a field named `image`.

Recommended response:

```json
{
  "label": "PET plastic bottle",
  "confidence": 0.978,
  "description": "A clear PET drinks bottle.",
  "bin": "Plastic recycling",
  "advice": "Empty and rinse the bottle before recycling.",
  "alternatives": [
    { "label": "HDPE bottle", "confidence": 0.014 },
    { "label": "Mixed plastic", "confidence": 0.008 }
  ]
}
```

Your API must allow requests from the website domain through CORS.

## Included files

- `index.html` — main landing page
- `classify.html` — image upload and result page
- `styles.css` — all visual styling and responsive layouts
- `app.js` — navigation and page animations
- `classifier.js` — upload logic, demo mode and API connection
- `assets/` — favicon and the three supplied images
