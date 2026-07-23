/**
 * CONNECT YOUR MODEL HERE
 * -----------------------
 * Leave this empty to use the built-in presentation/demo results.
 * When your API is ready, replace the empty string with its public HTTPS URL:
 * const API_ENDPOINT = "https://your-api.example.com/predict";
 *
 * The page sends:
 *   POST multipart/form-data
 *   field name: image
 *
 * Recommended JSON response:
 * {
 *   "label": "PET plastic bottle",
 *   "confidence": 0.978,
 *   "description": "A clear PET drinks bottle.",
 *   "bin": "Plastic recycling",
 *   "advice": "Empty and rinse the bottle before recycling.",
 *   "alternatives": [
 *     { "label": "HDPE bottle", "confidence": 0.014 },
 *     { "label": "Mixed plastic", "confidence": 0.008 }
 *   ]
 * }
 */
const API_ENDPOINT = "https://waste-ai-api-1sg0.onrender.com/predict";

const MAX_SIZE = 8 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const imageInput = document.getElementById("imageInput");
const dropZone = document.getElementById("dropZone");
const imagePreview = document.getElementById("imagePreview");
const previewImage = document.getElementById("previewImage");
const changeImage = document.getElementById("changeImage");
const removeImage = document.getElementById("removeImage");
const classifyButton = document.getElementById("classifyButton");
const uploadError = document.getElementById("uploadError");
const resultEmpty = document.getElementById("resultEmpty");
const resultLoading = document.getElementById("resultLoading");
const resultContent = document.getElementById("resultContent");
const scanAnother = document.getElementById("scanAnother");
const modeBadge = document.getElementById("modeBadge");

let selectedFile = null;
let previewUrl = null;

if (API_ENDPOINT) {
  modeBadge.textContent = "Live model";
  modeBadge.classList.add("live");
}

function showError(message) {
  uploadError.textContent = message;
  uploadError.hidden = false;
}

function clearError() {
  uploadError.hidden = true;
  uploadError.textContent = "";
}

function validateFile(file) {
  if (!file) return "No image was selected.";
  if (!ACCEPTED_TYPES.includes(file.type)) return "Please choose a JPG, PNG or WEBP image.";
  if (file.size > MAX_SIZE) return "That image is larger than 8 MB. Please choose a smaller file.";
  return null;
}

function resetResult() {
  resultEmpty.hidden = false;
  resultLoading.hidden = true;
  resultContent.hidden = true;
}

function setFile(file) {
  clearError();
  const error = validateFile(file);
  if (error) {
    showError(error);
    return;
  }

  selectedFile = file;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  dropZone.hidden = true;
  imagePreview.hidden = false;
  classifyButton.disabled = false;
  resetResult();
}

function clearFile() {
  selectedFile = null;
  imageInput.value = "";
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  previewImage.removeAttribute("src");
  imagePreview.hidden = true;
  dropZone.hidden = false;
  classifyButton.disabled = true;
  clearError();
  resetResult();
}

function showLoading() {
  resultEmpty.hidden = true;
  resultContent.hidden = true;
  resultLoading.hidden = false;
}

function normalizeConfidence(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return number > 1 ? Math.min(number / 100, 1) : Math.min(Math.max(number, 0), 1);
}

function renderResult(result) {
  const confidence = normalizeConfidence(result.confidence);
  const percent = Math.round(confidence * 100);

  document.getElementById("resultLabel").textContent = result.label || "Unknown item";
  document.getElementById("resultDescription").textContent = result.description || "The model returned a classification for this item.";
  document.getElementById("confidenceChip").textContent = `${percent}%`;
  document.getElementById("confidenceText").textContent = `${percent}%`;
  document.getElementById("confidenceBar").style.width = `${percent}%`;
  document.getElementById("resultBin").textContent = result.bin || "Check local guidance";
  document.getElementById("resultAdvice").textContent = result.advice || "Waste rules vary by location, so confirm with your local collection service.";

  const alternatives = Array.isArray(result.alternatives) ? result.alternatives.slice(0, 3) : [];
  const list = document.getElementById("alternativesList");
  list.innerHTML = "";

  if (!alternatives.length) {
    const row = document.createElement("div");
    row.className = "alternative-row";
    row.innerHTML = "<span>No alternative classes returned</span><b>—</b>";
    list.appendChild(row);
  } else {
    alternatives.forEach((alternative) => {
      const row = document.createElement("div");
      row.className = "alternative-row";
      const name = document.createElement("span");
      name.textContent = alternative.label || "Alternative";
      const score = document.createElement("b");
      score.textContent = `${Math.round(normalizeConfidence(alternative.confidence) * 100)}%`;
      row.append(name, score);
      list.appendChild(row);
    });
  }

  resultLoading.hidden = true;
  resultEmpty.hidden = true;
  resultContent.hidden = false;
}

async function callModel(file) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(API_ENDPOINT, { method: "POST", body: formData });
  if (!response.ok) throw new Error(`The model API returned ${response.status}.`);
  return response.json();
}

function demoPrediction(file) {
  const examples = [
    {
      label: "PET plastic bottle",
      confidence: 0.978,
      description: "The image most closely matches a transparent PET drinks bottle.",
      bin: "Plastic recycling",
      advice: "Empty and rinse the bottle. Keep or remove the cap according to your local rules.",
      alternatives: [
        { label: "HDPE bottle", confidence: 0.014 },
        { label: "Mixed plastic packaging", confidence: 0.008 }
      ]
    },
    {
      label: "Aluminium can",
      confidence: 0.956,
      description: "The object has the shape and reflective surface of a beverage can.",
      bin: "Metal recycling",
      advice: "Empty the can and place it loose in the metal or mixed-recycling stream.",
      alternatives: [
        { label: "Steel food can", confidence: 0.031 },
        { label: "Foil packaging", confidence: 0.013 }
      ]
    },
    {
      label: "Cardboard packaging",
      confidence: 0.931,
      description: "The model sees a paper-fibre package with corrugated or folded-card features.",
      bin: "Paper and cardboard",
      advice: "Flatten the package and remove food residue, plastic film or foam inserts.",
      alternatives: [
        { label: "Mixed paper", confidence: 0.046 },
        { label: "Carton composite", confidence: 0.023 }
      ]
    },
    {
      label: "Glass bottle",
      confidence: 0.944,
      description: "The item appears to be rigid transparent glass packaging.",
      bin: "Glass recycling",
      advice: "Empty and rinse it. Remove lids or corks where your local system requests this.",
      alternatives: [
        { label: "Clear rigid plastic", confidence: 0.034 },
        { label: "Ceramic container", confidence: 0.022 }
      ]
    }
  ];

  const seed = Array.from(file.name).reduce((sum, character) => sum + character.charCodeAt(0), file.size % 97);
  return examples[seed % examples.length];
}

async function classify() {
  if (!selectedFile) return;
  clearError();
  showLoading();
  classifyButton.disabled = true;

  try {
    const result = API_ENDPOINT
      ? await callModel(selectedFile)
      : await new Promise((resolve) => setTimeout(() => resolve(demoPrediction(selectedFile)), 1200));
    renderResult(result);
  } catch (error) {
    resetResult();
    showError(error.message || "The image could not be classified. Please try again.");
  } finally {
    classifyButton.disabled = false;
  }
}

dropZone.addEventListener("click", () => imageInput.click());
changeImage.addEventListener("click", () => imageInput.click());
removeImage.addEventListener("click", clearFile);
classifyButton.addEventListener("click", classify);
scanAnother.addEventListener("click", clearFile);
imageInput.addEventListener("change", (event) => setFile(event.target.files[0]));

["dragenter", "dragover"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragover");
  });
});

dropZone.addEventListener("drop", (event) => setFile(event.dataTransfer.files[0]));
