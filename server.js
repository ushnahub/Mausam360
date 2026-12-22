const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Serve existing HTML, CSS, JavaScript and assets
app.use(express.static(__dirname));
app.use(express.json());

// ========================================
// 1. DEMONSTRATION ALERT DATA
// These records are fictional test examples.
// They are NOT live or official alerts.
// ========================================

const demoAlerts = [
    {
        id: 1,
        hazard: "cyclone",
        location: "Surat",
        time: "tonight",
        description: "Sample cyclone record for testing only.",
        dataType: "DEMONSTRATION DATA"
    },
    {
        id: 2,
        hazard: "heavy rainfall",
        location: "Ahmedabad",
        time: "tomorrow",
        description: "Sample rainfall record for testing only.",
        dataType: "DEMONSTRATION DATA"
    },
    {
        id: 3,
        hazard: "flood",
        location: "Vadodara",
        time: "today",
        description: "Sample flood record for testing only.",
        dataType: "DEMONSTRATION DATA"
    }
];

// ========================================
// 2. HOME ROUTE
// Check whether the backend is running.
// ========================================

app.get("/", (req, res) => {
    res.json({
        message: "Mausam360 backend is running!",
        status: "OK"
    });
});

// ========================================
// SERVE STATIC FILES
// Serve HTML pages from project root and assets
// ========================================

app.use(express.static(path.join(__dirname)));
app.use("/assets", express.static(path.join(__dirname, "assets")));

// ========================================
// 3. GET ALERTS
// Return the demonstration records.
// ========================================

app.get("/api/alerts", (req, res) => {
    res.json({
        dataType: "DEMONSTRATION DATA - NOT LIVE OFFICIAL ALERTS",
        count: demoAlerts.length,
        alerts: demoAlerts
    });
});

// ========================================
// 4. VERIFY CLAIM
// Receive a claim and compare keywords
// against the demonstration records.
// ========================================

app.post("/api/verify", (req, res) => {
    const claim = req.body.claim;

    // Make sure the user has entered a claim.
    if (typeof claim !== "string" || claim.trim() === "") {
        return res.status(400).json({
            error: "Please provide a claim to analyse."
        });
    }

    const text = claim.toLowerCase();

    // Identify common hazard keywords.
    const hazardKeywords = [
        "cyclone",
        "flood",
        "flooding",
        "heavy rain",
        "heavy rainfall",
        "earthquake",
        "heatwave",
        "heat wave",
        "landslide",
        "storm"
    ];

    const detectedHazards = hazardKeywords.filter(hazard =>
        text.includes(hazard)
    );

    // Identify places supported by our simple demo.
    const places = [
        "Surat",
        "Ahmedabad",
        "Vadodara",
        "Rajkot",
        "Mumbai",
        "Delhi",
        "Chennai"
    ];

    const detectedPlaces = places.filter(place =>
        text.includes(place.toLowerCase())
    );

    // Look for records matching both a hazard and a place.
    // A match is only a match with fictional demo data.
    const matchedDemoAlerts = demoAlerts.filter(alert => {
        const hazardMatches = detectedHazards.some(hazard => {
            return hazard === alert.hazard ||
                (alert.hazard === "flood" && hazard === "flooding") ||
                (alert.hazard === "heavy rainfall" && hazard === "heavy rain");
        });

        const placeMatches = detectedPlaces.some(place =>
            place.toLowerCase() === alert.location.toLowerCase()
        );

        return hazardMatches && placeMatches;
    });

    // A demo match cannot prove a real-world claim.
    // Missing records cannot prove a claim is false.
    let result = "UNVERIFIED";
    let explanation =
        "No matching demonstration record was found, or the available " +
        "information was insufficient. This does not mean the claim is false.";

    if (matchedDemoAlerts.length > 0) {
        result = "DEMO_MATCH";
        explanation =
            "The claim matches one or more demonstration records. " +
            "These records are fictional test data and do not verify " +
            "the real-world claim.";
    }

    // Send the analysis back to the frontend.
    res.json({
        result: result,
        claim: claim,
        detectedHazards: detectedHazards,
        detectedPlaces: detectedPlaces,
        matchedDemoAlerts: matchedDemoAlerts,
        explanation: explanation,
        dataType: "DEMONSTRATION ONLY - NO LIVE OFFICIAL DATA CHECKED"
    });
});

// ========================================
// 5. START THE SERVER
// ========================================

app.listen(PORT, () => {
    console.log(
        `Mausam360 backend running at http://localhost:${PORT}`
    );
});