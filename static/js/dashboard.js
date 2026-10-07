document.addEventListener('DOMContentLoaded', loadDashboardData);

let allReviews = [];

async function loadDashboardData() {
    try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();

        // Update Summary
        document.getElementById('totalReviews').textContent = data.summary.total;
        document.getElementById('avgConfidence').textContent = (data.summary.avg_confidence * 100).toFixed(1) + '%';
        document.getElementById('totalPositive').textContent = data.summary.positive;
        document.getElementById('totalNegative').textContent = data.summary.negative;
        document.getElementById('totalNeutral').textContent = data.summary.neutral;

        // Render Chart
        renderDashboardChart(data.summary);

        // Update Wordclouds
        const wcPos = document.getElementById('wcPositive');
        const wcNeg = document.getElementById('wcNegative');
        
        if (data.wordclouds.positive) {
            wcPos.src = 'data:image/png;base64,' + data.wordclouds.positive;
            wcPos.style.display = 'block';
        } else {
            wcPos.style.display = 'none';
            wcPos.parentElement.insertAdjacentHTML('beforeend', '<p style="color: var(--text-secondary); margin-top: 1rem; text-align: center;">Belum ada data</p>');
        }

        if (data.wordclouds.negative) {
            wcNeg.src = 'data:image/png;base64,' + data.wordclouds.negative;
            wcNeg.style.display = 'block';
        } else {
            wcNeg.style.display = 'none';
            wcNeg.parentElement.insertAdjacentHTML('beforeend', '<p style="color: var(--text-secondary); margin-top: 1rem; text-align: center;">Belum ada data</p>');
        }

        // Populate Table
        allReviews = data.recent_reviews;
        renderTable(allReviews);

    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function renderDashboardChart(summary) {
    const ctx = document.getElementById('dashboardChart').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Positif', 'Netral', 'Negatif'],
            datasets: [{
                data: [summary.positive, summary.neutral, summary.negative],
                backgroundColor: ['#4ade80', '#facc15', '#f87171'],
                borderColor: 'rgba(30, 41, 59, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#94a3b8' } }
            }
        }
    });
}

function renderTable(reviews) {
    const tbody = document.querySelector('#reviewsTable tbody');
    tbody.innerHTML = '';

    if (!reviews || reviews.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td colspan="5" style="text-align: center; color: var(--text-secondary); padding: var(--space-8);">Belum ada data ulasan.</td>`;
        tbody.appendChild(tr);
        return;
    }

    reviews.forEach(review => {
        const tr = document.createElement('tr');

        // Format timestamp
        const date = new Date(review.timestamp).toLocaleString('id-ID');

        // Style sentiment class
        let sentimentClass = '';
        if (review.sentiment === 'Positive') sentimentClass = 'text-positive';
        else if (review.sentiment === 'Negative') sentimentClass = 'text-negative';
        else sentimentClass = 'text-neutral';

        tr.innerHTML = `
            <td>${review.id}</td>
            <td class="text-cell">${review.text}</td>
            <td><span class="${sentimentClass}">${review.sentiment}</span></td>
            <td>${(review.confidence * 100).toFixed(1)}%</td>
            <td>${date}</td>
        `;
        tbody.appendChild(tr);
    });
}

function filterTable() {
    const filter = document.getElementById('filterSentiment').value;
    if (filter === 'all') {
        renderTable(allReviews);
    } else {
        const filtered = allReviews.filter(r => r.sentiment === filter);
        renderTable(filtered);
    }
}

async function clearHistory() {
    if (confirm("Apakah Anda yakin ingin menghapus SEMUA riwayat analisis? Tindakan ini tidak dapat dibatalkan.")) {
        try {
            const response = await fetch('/api/clear_history', {
                method: 'DELETE'
            });
            const data = await response.json();

            if (response.ok) {
                alert('Riwayat berhasil dihapus.');
                location.reload();
            } else {
                alert('Gagal menghapus riwayat: ' + data.error);
            }
        } catch (error) {
            console.error('Error clearing history:', error);
            alert('Terjadi kesalahan koneksi.');
        }
    }
}
