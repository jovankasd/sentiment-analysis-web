let myChart = null;

async function analyzeSentiment() {
    const text = document.getElementById('inputText').value;
    const btn = document.getElementById('analyzeBtn');
    const spinner = document.getElementById('loading');
    const resultSection = document.getElementById('resultSection');

    if (!text.trim()) {
        alert('Mohon masukkan teks terlebih dahulu.');
        return;
    }

    // UI Loading State
    btn.disabled = true;
    const rightPanel = document.getElementById('rightPanel');
    rightPanel.style.display = 'block';
    spinner.style.display = 'flex';
    resultSection.style.display = 'none';
    
    // Scroll up to the loading area
    rightPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
        const response = await fetch('/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: text })
        });

        const data = await response.json();

        if (response.ok) {
            displayResults(data);
        } else {
            alert('Error: ' + (data.error || 'Terjadi kesalahan saat analisis.'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Terjadi kesalahan koneksi.');
    } finally {
        btn.disabled = false;
        spinner.style.display = 'none';
        // Only show results if we got a valid response (which calls displayResults and shows it there)
    }
}

function displayResults(data) {
    const resultSection = document.getElementById('resultSection');
    const sentimentBadge = document.getElementById('sentimentResult');
    const confidenceScore = document.getElementById('confidenceScore');
    const wordcloudImg = document.getElementById('wordcloudImg');

    // Update Text Content
    sentimentBadge.textContent = data.sentiment;
    confidenceScore.textContent = `${(data.confidence_score * 100).toFixed(2)}%`;

    // Update Badge Style & Theme
    sentimentBadge.className = 'sentiment-badge';
    document.body.className = ''; 

    const theme = data.sentiment.toLowerCase();
    sentimentBadge.classList.add(`sentiment-${theme}`);
    document.body.classList.add(`theme-${theme}`);

    // Update Wordcloud
    if (data.wordcloud) {
        wordcloudImg.src = 'data:image/png;base64,' + data.wordcloud;
    }

    // Render Chart
    renderChart(data.confidence_breakdown);

    // Show Results
    resultSection.style.display = 'grid';
    
    // Scroll up to the results area since the form is now at the bottom
    document.getElementById('rightPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderChart(confidenceData) {
    const ctx = document.getElementById('sentimentChart').getContext('2d');

    // Destroy previous chart if exists
    if (myChart) {
        myChart.destroy();
    }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Positif', 'Netral', 'Negatif'],
            datasets: [{
                data: [
                    confidenceData.Positive,
                    confidenceData.Neutral,
                    confidenceData.Negative
                ],
                backgroundColor: [
                    '#4ade80', // Green
                    '#facc15', // Yellow
                    '#f87171'  // Red
                ],
                borderColor: 'rgba(30, 41, 59, 1)', // Matches card bg
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8'
                    }
                }
            }
        }
    });
}