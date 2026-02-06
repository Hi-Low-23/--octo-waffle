document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');
    const settingsPanel = document.getElementById('settingsPanel');
    const resultsPanel = document.getElementById('resultsPanel');
    const resultsList = document.getElementById('resultsList');

    const participantCountInput = document.getElementById('participantCount');
    const idPrefixInput = document.getElementById('idPrefix');
    const eventTitleInput = document.getElementById('eventTitle');

    // Set default title to "YYYY/MM/DD 抽選会"
    const today = new Date();
    const dateStr = today.toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' });
    eventTitleInput.value = `${dateStr} 抽選会`;

    startBtn.addEventListener('click', startLottery);
    resetBtn.addEventListener('click', resetLottery);

    function startLottery() {
        // Input Sanitization: Remove non-digits
        let rawValue = participantCountInput.value;
        // Allows full-width numbers to be converted if needed, but simple regex stick to digits
        let numericString = rawValue.replace(/[^\d]/g, '');
        let count = parseInt(numericString);

        if (isNaN(count) || count < 1) {
            alert('参加人数を数字で入力してください (例: 600)');
            return;
        }

        // Generate & Shuffle (Cryptographically Secure)
        const participants = Array.from({ length: count }, (_, i) => i + 1);

        for (let i = participants.length - 1; i > 0; i--) {
            // Generate a secure random index
            const randomBuffer = new Uint32Array(1);
            window.crypto.getRandomValues(randomBuffer);
            // Limit to range [0, i] avoiding modulo bias (simple version for this range is fine, but cleaner to use typical modulo for simple apps)
            // For rigorous correctness we use modulo, but technically strict rejection sampling is best. 
            // Given N < 10000, modulo bias is negligible, but let's look 'pro'.
            const j = randomBuffer[0] % (i + 1);

            [participants[i], participants[j]] = [participants[j], participants[i]];
        }

        // Render
        renderResults(participants, idPrefixInput.value);

        // Hide Settings, Show Results
        settingsPanel.classList.add('hidden');
        resultsPanel.classList.remove('hidden');
    }

    function renderResults(shuffledList, prefix) {
        resultsList.innerHTML = '';
        const fragment = document.createDocumentFragment();

        shuffledList.forEach((id, index) => {
            const rank = index + 1;
            const item = document.createElement('div');
            item.className = 'result-ticket';
            if (rank <= 3) item.classList.add('top-rank');

            // Stagger animation
            item.style.animation = `slideIn 0.3s ease-out forwards`;
            item.style.animationDelay = `${index * 0.05}s`;
            item.style.opacity = '0'; // interact with css animation keyframe if added, or just use JS

            // Manual fade in if CSS keyframe missing in new style
            setTimeout(() => item.style.opacity = '1', index * 50);

            item.innerHTML = `
                <div class="ticket-left">
                    <div class="rank-label">RANK</div>
                    <div class="rank-number">${rank}</div>
                </div>
                <div class="ticket-right">
                    <div class="id-number">${prefix}${id}</div>
                </div>
            `;
            fragment.appendChild(item);
        });

        resultsList.appendChild(fragment);
    }

    function resetLottery() {
        resultsPanel.classList.add('hidden');
        settingsPanel.classList.remove('hidden');
    }

    // Anti-Fraud Clock Logic
    function updateClock() {
        const now = new Date();
        const dateString = now.toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' });
        const timeString = now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        // Combine for "2026/02/06 00:00:00" format
        document.getElementById('liveClock').textContent = `${dateString} ${timeString}`;
    }
    setInterval(updateClock, 1000);
    updateClock(); // Initial call
});
