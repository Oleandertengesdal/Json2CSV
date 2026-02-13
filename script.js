// DOM Elements
const jsonInput = document.getElementById('jsonInput');
const outputArea = document.getElementById('outputArea');
const fileInput = document.getElementById('fileInput');
const convertToCSVButton = document.getElementById('convertToCSVButton');
const convertToJsonButton = document.getElementById('convertToJsonButton');
const downloadButton = document.getElementById('downloadButton');
const clearButton = document.getElementById('clearButton');
const copyButton = document.getElementById('copyButton');
/**
 * Converts JSON array of objects to CSV string
 */
function jsonToCSV(json) {
    if (json.length === 0)
        return "";
    const headers = Object.keys(json[0]);
    const csvRows = [];
    // Add header row
    csvRows.push(headers.join(','));
    // Add data rows
    for (const row of json) {
        const values = headers.map(header => {
            const val = row[header];
            const escaped = ('' + val).replace(/"/g, '""'); // Escape double quotes
            return `"${escaped}"`; // Wrap in quotes to handle commas
        });
        csvRows.push(values.join(','));
    }
    return csvRows.join('\n');
}
/**
 * Converts CSV string to JSON array of objects
 */
function csvToJSON(csv) {
    const lines = csv.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0)
        return [];
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const result = [];
    for (let i = 1; i < lines.length; i++) {
        const obj = {};
        const currentline = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        headers.forEach((header, index) => {
            obj[header] = currentline[index];
        });
        result.push(obj);
    }
    return result;
}
// --- Event Handlers ---
convertToCSVButton.addEventListener('click', () => {
    try {
        const input = jsonInput.value.trim();
        if (!input)
            return;
        const json = JSON.parse(input);
        const data = Array.isArray(json) ? json : [json];
        outputArea.value = jsonToCSV(data);
    }
    catch (error) {
        alert("Invalid JSON format. Please check your input.");
        console.error(error);
    }
});
convertToJsonButton.addEventListener('click', () => {
    try {
        const input = jsonInput.value.trim();
        if (!input)
            return;
        const json = csvToJSON(input);
        outputArea.value = JSON.stringify(json, null, 4);
    }
    catch (error) {
        alert("Error parsing CSV. Please check your data.");
        console.error(error);
    }
});
clearButton.addEventListener('click', () => {
    jsonInput.value = "";
    outputArea.value = "";
    fileInput.value = "";
});
copyButton.addEventListener('click', () => {
    if (!outputArea.value)
        return;
    navigator.clipboard.writeText(outputArea.value)
        .then(() => alert("Copied to clipboard!"))
        .catch(err => console.error('Could not copy text: ', err));
});
downloadButton.addEventListener('click', () => {
    const content = outputArea.value;
    if (!content)
        return;
    const isJson = content.trim().startsWith('[') || content.trim().startsWith('{');
    const blob = new Blob([content], { type: isJson ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isJson ? 'converted_data.json' : 'converted_data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});
fileInput.addEventListener('change', (e) => {
    var _a;
    const file = (_a = e.target.files) === null || _a === void 0 ? void 0 : _a[0];
    if (!file)
        return;
    const reader = new FileReader();
    reader.onload = (event) => {
        var _a;
        jsonInput.value = (_a = event.target) === null || _a === void 0 ? void 0 : _a.result;
    };
    reader.readAsText(file);
});
