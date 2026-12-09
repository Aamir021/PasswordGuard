const passwordInput = document.getElementById("passwordInput");
const toggleButton = document.getElementById("togglePassword");
const analyzeButton = document.getElementById("analyzeBtn");
const resetButton = document.getElementById("resetBtn");
const errorMessage = document.getElementById("errorMessage");

const elements = {
    charCount: document.getElementById("charCount"),
    scoreRing: document.getElementById("scoreRing"),
    scoreValue: document.getElementById("scoreValue"),
    scoreBar: document.getElementById("scoreBar"),
    strengthText: document.getElementById("strengthText"),
    strengthDescription: document.getElementById("strengthDescription"),
    statusPill: document.getElementById("statusPill"),
    lengthValue: document.getElementById("lengthValue"),
    entropyValue: document.getElementById("entropyValue"),
    typesValue: document.getElementById("typesValue"),
    diversityCount: document.getElementById("diversityCount"),
    recommendationTitle: document.getElementById("recommendationTitle"),
    recommendationText: document.getElementById("recommendationText"),
    warningLine: document.getElementById("warningLine")
};

let requestNumber = 0;

const categories = [
    ["upperItem", value => /[A-Z]/.test(value)],
    ["lowerItem", value => /[a-z]/.test(value)],
    ["digitItem", value => /[0-9]/.test(value)],
    ["specialItem", value => /[^A-Za-z0-9]/.test(value)]
];


function setColor(color) {

    const palette = {
        weak: "#ffad4f",
        moderate: "#ffd166",
        strong: "#5ee69a",
        idle: "#7b91a8"
    };

    return palette[color] || palette.idle;
}


// DISPLAY ANALYSIS RESULTS

function showResult(data, isPreview = false) {

    const score = Number(data.score) || 0;
    const color = data.color || "idle";
    const ringColor = setColor(color);

    elements.scoreRing.style.setProperty(
        "--score",
        `${score * 3.6}deg`
    );

    elements.scoreRing.style.setProperty(
        "--ring-color",
        ringColor
    );

    elements.scoreValue.textContent = score;

    elements.scoreBar.style.width = `${score}%`;
    elements.scoreBar.style.background = ringColor;

    elements.strengthText.textContent = data.strength;
    elements.strengthText.style.color = ringColor;

    elements.strengthDescription.textContent =
        data.description;

    elements.statusPill.textContent = isPreview
        ? "Live estimate"
        : "Analysis complete";

    elements.statusPill.style.color = ringColor;

    elements.lengthValue.textContent = data.length;

    elements.entropyValue.textContent =
        `${Number(data.entropy).toFixed(2)} bits`;

    elements.typesValue.textContent =
        `${data.character_types}/4`;

    elements.diversityCount.textContent =
        `${data.character_types} / 4`;


    // CHARACTER DIVERSITY

    categories.forEach(([id, test]) => {

        document.getElementById(id).classList.toggle(
            "active",
            test(passwordInput.value)
        );

    });


    // RECOMMENDATIONS

    const recommendations = data.recommendations || [];

    elements.recommendationTitle.textContent =
        isPreview
            ? "Live improvement tip"
            : "Recommended improvement";

    elements.recommendationText.textContent =
        recommendations[0] || "Use unique passwords.";


    // SECURITY WARNINGS

    const warnings = [];

    if (data.common_password) {
        warnings.push(
            "This password matches a common password or a simple variation."
        );
    }

    if (data.predictable_pattern) {
        warnings.push(
            "This password contains a predictable pattern."
        );
    }

    elements.warningLine.textContent = warnings.join(" ");

    elements.warningLine.classList.toggle(
        "hidden",
        warnings.length === 0
    );
}


// LIVE PASSWORD ESTIMATION

function estimateLocally(password) {

    const upper = /[A-Z]/.test(password);
    const lower = /[a-z]/.test(password);
    const digits = /[0-9]/.test(password);
    const special = /[^A-Za-z0-9]/.test(password);

    const types = [
        upper,
        lower,
        digits,
        special
    ].filter(Boolean).length;

    const pool =
        (lower ? 26 : 0) +
        (upper ? 26 : 0) +
        (digits ? 10 : 0) +
        (special ? 32 : 0);

    const entropy = pool
        ? password.length * Math.log2(pool)
        : 0;

    const normalized = password
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    const common = [
        "123456",
        "password",
        "password123",
        "qwerty",
        "admin",
        "letmein",
        "welcome"
    ].includes(normalized);

    const predictable =
        /(123|234|345|456|abc|bcd|qwerty|asdf|(.)\1\1)/i
        .test(password);

    let score = Math.min(password.length, 16) / 16 * 48;

    score += types * 9;

    if (password.length >= 12) score += 8;
    if (password.length >= 16) score += 5;

    if (common) score -= 45;
    if (predictable) score -= 18;

    score = Math.max(
        0,
        Math.min(100, Math.round(score))
    );

    let strength;
    let color;

    if (score >= 75) {
        strength = "Strong";
        color = "strong";
    } else if (score >= 45) {
        strength = "Moderate";
        color = "moderate";
    } else {
        strength = "Weak";
        color = "weak";
    }

    const recommendations = [];

    if (password.length < 12) {
        recommendations.push("Use at least 12 characters.");
    }

    if (!upper) {
        recommendations.push("Add uppercase letters (A-Z).");
    }

    if (!lower) {
        recommendations.push("Add lowercase letters (a-z).");
    }

    if (!digits) {
        recommendations.push("Add numbers (0-9).");
    }

    if (!special) {
        recommendations.push("Consider adding a symbol.");
    }

    if (common) {
        recommendations.push(
            "Avoid common passwords and simple variations."
        );
    }

    if (predictable) {
        recommendations.push(
            "Avoid sequences and repeated characters."
        );
    }

    if (recommendations.length === 0) {
        recommendations.push(
            "Good mix of length and character types."
        );
    }

    return {
        score,
        strength,
        color,
        length: password.length,
        entropy,
        character_types: types,
        description: "Live estimate. Run analysis for the full result.",
        common_password: common,
        predictable_pattern: predictable,
        recommendations
    };
}


// LIVE UPDATE

function updateLiveView() {

    const value = passwordInput.value;

    elements.charCount.textContent =
        `${value.length} / 256`;

    errorMessage.textContent = "";

    if (!value) {
        resetDashboard();
        return;
    }

    const preview = estimateLocally(value);

    showResult(preview, true);
}


// RESET DASHBOARD

function resetDashboard() {

    elements.scoreRing.style.setProperty(
        "--score",
        "0deg"
    );

    elements.scoreRing.style.setProperty(
        "--ring-color",
        setColor("idle")
    );

    elements.scoreValue.textContent = "—";
    elements.scoreBar.style.width = "0%";

    elements.strengthText.textContent = "Not analyzed";
    elements.strengthText.style.color = "#c4d1df";

    elements.strengthDescription.textContent =
        "Your result will appear here.";

    elements.statusPill.textContent = "Waiting for input";
    elements.statusPill.style.color = "";

    elements.lengthValue.textContent = "—";
    elements.entropyValue.textContent = "—";
    elements.typesValue.textContent = "—";

    elements.diversityCount.textContent = "0 / 4";

    elements.recommendationTitle.textContent =
        "Recommended improvement";

    elements.recommendationText.textContent =
        "Type a sample password to see a suggestion.";

    elements.warningLine.textContent = "";
    elements.warningLine.classList.add("hidden");

    categories.forEach(([id]) => {
        document.getElementById(id).classList.remove("active");
    });
}


// PASSWORD INPUT EVENT

passwordInput.addEventListener(
    "input",
    updateLiveView
);


// SHOW / HIDE PASSWORD

toggleButton.addEventListener("click", () => {

    const showing = passwordInput.type === "text";

    passwordInput.type = showing
        ? "password"
        : "text";

    toggleButton.textContent = showing
        ? "Show"
        : "Hide";

    toggleButton.setAttribute(
        "aria-label",
        showing ? "Show password" : "Hide password"
    );

});


// ANALYZE PASSWORD USING FLASK API

analyzeButton.addEventListener("click", async () => {

    const password = passwordInput.value;

    if (!password) {

        errorMessage.textContent =
            "Please enter a sample password first.";

        passwordInput.focus();
        return;
    }

    const thisRequest = ++requestNumber;

    analyzeButton.disabled = true;
    analyzeButton.textContent = "Analyzing...";

    errorMessage.textContent = "";

    try {

        const response = await fetch("/api/analyze", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                password: password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Analysis failed."
            );
        }

        if (
            thisRequest === requestNumber &&
            passwordInput.value === password
        ) {
            showResult(data, false);
        }

    } catch (error) {

        errorMessage.textContent =
            error.message ||
            "Could not connect to the local analyzer.";

    } finally {

        analyzeButton.disabled = false;

        analyzeButton.innerHTML =
            'Analyze Password <span>→</span>';

    }

});


// CLEAR BUTTON

resetButton.addEventListener("click", () => {

    requestNumber++;

    passwordInput.value = "";
    passwordInput.type = "password";

    toggleButton.textContent = "Show";

    toggleButton.setAttribute(
        "aria-label",
        "Show password"
    );

    elements.charCount.textContent = "0 / 256";

    errorMessage.textContent = "";

    resetDashboard();

    passwordInput.focus();

});


// ENTER KEY SUPPORT

passwordInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        analyzeButton.click();
    }

});