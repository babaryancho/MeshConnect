// DOM Elements
const themeToggle = document.getElementById('theme-toggle');
const connectWalletBtn = document.getElementById('connect-wallet-btn');
const mobileConnectWalletBtn = document.getElementById('mobile-connect-wallet');
const loginBtn = document.getElementById('login-btn');
const mobileLoginBtn = document.getElementById('mobile-login');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenuCloseBtn = document.getElementById('mobile-menu-close');
const mobileMenu = document.getElementById('mobile-menu');
const getStartedBtn = document.getElementById('get-started-btn');
const learnMoreBtn = document.getElementById('learn-more-btn');
const dashboard = document.getElementById('dashboard');
const disconnectBtn = document.getElementById('disconnect-btn');
const walletModal = document.getElementById('wallet-modal');
const loginModal = document.getElementById('login-modal');
const claimModal = document.getElementById('claim-modal');
const tokenomicsModal = document.getElementById('tokenomics-modal');
const modalCloseButtons = document.querySelectorAll('.modal-close');
const walletOptions = document.querySelectorAll('.wallet-option');
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');
const bandwidthSlider = document.getElementById('bandwidth-slider');
const bandwidthValue = document.getElementById('bandwidth-value');
const sharingToggle = document.getElementById('sharing-toggle');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const currentSpeed = document.getElementById('current-speed');
const claimRewardsBtn = document.getElementById('claim-rewards-btn');
const viewTokenomicsBtn = document.getElementById('view-tokenomics');
const copyAddressBtn = document.getElementById('copy-address');
const copyWalletAddressBtn = document.getElementById('copy-wallet-address');
const copyReferralBtn = document.getElementById('copy-referral');
const faqItems = document.querySelectorAll('.faq-item');
const faqToggles = document.querySelectorAll('.faq-toggle');
const shareTwitterBtn = document.getElementById('share-twitter');
const shareFacebookBtn = document.getElementById('share-facebook');
const claimToSelect = document.getElementById('claim-to');
const exchangeAddressGroup = document.getElementById('exchange-address-group');
const claimSlider = document.getElementById('claim-slider');
const claimAmount = document.getElementById('claim-amount');
const confirmClaimBtn = document.getElementById('confirm-claim-btn');
const emailLoginForm = document.getElementById('email-login-form');
const emailLoginBtn = document.getElementById('email-login-btn');
const passwordGroup = document.getElementById('password-group');
const otpGroup = document.getElementById('otp-group');
const verifyOtpBtn = document.getElementById('verify-otp-btn');
const otpCountdown = document.getElementById('otp-countdown');
const signupBtn = document.getElementById('signup-btn');

// State
let isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
let isConnected = false;
let isSharingEnabled = false;
let currentBandwidth = 0;
let walletAddress = '';
let userPoints = 0;
let meshBalance = 0;
let ethBalance = 0;
let referralCount = 0;
let referralEarnings = 0;
let bandwidthShared = 0;
let speedInterval;
let countdownInterval;
let earningsChart;
let tokenomicsChart;

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Set initial theme
    setTheme(isDarkMode);
    
    // Initialize stats counters
    initCounters();
    
    // Initialize charts
    initTokenomicsChart();
    
    // Add event listeners
    setupEventListeners();
});

// Set theme (light/dark)
function setTheme(dark) {
    isDarkMode = dark;
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    themeToggle.innerHTML = dark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// Initialize counters with animation
function initCounters() {
    animateCounter('users-count', 0, 15783, 2000);
    animateCounter('nodes-count', 0, 5429, 2000);
    animateCounter('bandwidth-shared', 0, 1256, 2000);
    animateCounter('rewards-distributed', 0, 750000, 2000);
}

// Animate counter from start to end
function animateCounter(id, start, end, duration) {
    const element = document.getElementById(id);
    if (!element) return;
    
    const range = end - start;
    const increment = end > start ? 1 : -1;
    const stepTime = Math.abs(Math.floor(duration / range));
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        element.textContent = formatNumber(current);
        if (current === end) {
            clearInterval(timer);
        }
    }, stepTime);
}

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Setup all event listeners
function setupEventListeners() {
    // Theme toggle
    themeToggle.addEventListener('click', () => {
        setTheme(!isDarkMode);
    });
    
    // Mobile menu
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.add('active');
    });
    
    mobileMenuCloseBtn.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
    });
    
    // Connect wallet buttons
    connectWalletBtn.addEventListener('click', () => {
        openModal(walletModal);
    });
    
    mobileConnectWalletBtn.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        openModal(walletModal);
    });
    
    // Login buttons
    loginBtn.addEventListener('click', () => {
        openModal(loginModal);
    });
    
    mobileLoginBtn.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        openModal(loginModal);
    });
    
    // Get started button
    getStartedBtn.addEventListener('click', () => {
        openModal(walletModal);
    });
    
    // Learn more button
    learnMoreBtn.addEventListener('click', () => {
        document.getElementById('how-it-works').scrollIntoView({ behavior: 'smooth' });
    });
    
    // Disconnect button
    disconnectBtn.addEventListener('click', disconnectWallet);
    
    // Modal close buttons
    modalCloseButtons.forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.modal');
            closeModal(modal);
        });
    });
    
    // Close modals when clicking outside
    document.addEventListener('click', (e) => {
        const modals = document.querySelectorAll('.modal.active');
        modals.forEach(modal => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
    });
    
    // Wallet options
    walletOptions.forEach(option => {
        option.addEventListener('click', () => {
            const walletType = option.getAttribute('data-wallet');
            connectWallet(walletType);
        });
    });
    
    // Tabs
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to current tab and content
            tab.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
    
    // Bandwidth slider
    bandwidthSlider.addEventListener('input', () => {
        const value = bandwidthSlider.value;
        bandwidthValue.textContent = `${value}%`;
        currentBandwidth = parseInt(value);
        
        if (isSharingEnabled && currentBandwidth > 0) {
            updateBandwidthStatus();
        }
    });
    
    // Sharing toggle
    sharingToggle.addEventListener('change', () => {
        isSharingEnabled = sharingToggle.checked;
        
        if (isSharingEnabled) {
            startSharing();
        } else {
            stopSharing();
        }
    });
    
    // Claim rewards button
    claimRewardsBtn.addEventListener('click', () => {
        openModal(claimModal);
        updateClaimModal();
    });
    
    // View tokenomics button
    viewTokenomicsBtn.addEventListener('click', () => {
        openModal(tokenomicsModal);
    });
    
    // Copy buttons
    copyAddressBtn.addEventListener('click', () => {
        copyToClipboard(document.getElementById('user-address').textContent);
        showToast('Address copied to clipboard', 'success');
    });
    
    copyWalletAddressBtn.addEventListener('click', () => {
        copyToClipboard(document.getElementById('wallet-address').textContent);
        showToast('Wallet address copied to clipboard', 'success');
    });
    
    copyReferralBtn.addEventListener('click', () => {
        copyToClipboard(document.getElementById('referral-link').value);
        showToast('Referral link copied to clipboard', 'success');
    });
    
    // FAQ toggles
    faqToggles.forEach((toggle, index) => {
        toggle.addEventListener('click', () => {
            faqItems[index].classList.toggle('active');
        });
    });
    
    // Share buttons
    shareTwitterBtn.addEventListener('click', () => {
        const text = 'Join MeshConnect and earn crypto by sharing your unused bandwidth! Use my referral link:';
        const url = document.getElementById('referral-link').value;
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
    });
    
    shareFacebookBtn.addEventListener('click', () => {
        const url = document.getElementById('referral-link').value;
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
    });
    
    // Claim form
    claimToSelect.addEventListener('change', () => {
        if (claimToSelect.value === 'exchange') {
            exchangeAddressGroup.classList.remove('hidden');
        } else {
            exchangeAddressGroup.classList.add('hidden');
        }
    });
    
    claimSlider.addEventListener('input', () => {
        const percentage = parseInt(claimSlider.value);
        const maxPoints = parseInt(document.getElementById('available-points').textContent);
        const pointsToRedeem = Math.floor(maxPoints * (percentage / 100));
        
        claimAmount.value = pointsToRedeem;
        updateClaimSummary(pointsToRedeem);
    });
    
    claimAmount.addEventListener('input', () => {
        const pointsToRedeem = parseInt(claimAmount.value) || 0;
        const maxPoints = parseInt(document.getElementById('available-points').textContent);
        const percentage = Math.floor((pointsToRedeem / maxPoints) * 100);
        
        claimSlider.value = percentage;
        updateClaimSummary(pointsToRedeem);
    });
    
    confirmClaimBtn.addEventListener('click', (e) => {
        e.preventDefault();
        processClaim();
    });
    
    // Email login form
    emailLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        
        if (passwordGroup.classList.contains('hidden')) {
            // OTP flow
            passwordGroup.classList.add('hidden');
            otpGroup.classList.remove('hidden');
            emailLoginBtn.classList.add('hidden');
            verifyOtpBtn.classList.remove('hidden');
            startOtpCountdown();
        } else {
            // Password flow - switch to OTP for demo
            passwordGroup.classList.add('hidden');
            otpGroup.classList.remove('hidden');
            emailLoginBtn.classList.add('hidden');
            verifyOtpBtn.classList.remove('hidden');
            startOtpCountdown();
            showToast(`OTP sent to ${email}`, 'info');
        }
    });
    
    verifyOtpBtn.addEventListener('click', () => {
        const otp = document.getElementById('otp').value;
        if (otp.length === 6) {
            loginWithEmail();
        } else {
            showToast('Please enter a valid OTP', 'error');
        }
    });
    
    signupBtn.addEventListener('click', () => {
        showToast('Signup functionality will be available soon', 'info');
    });
}

// Open modal
function openModal(modal) {
    closeAllModals();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Close all modals
function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.classList.remove('active');
    });
}

// Connect wallet
function connectWallet(walletType) {
    showLoading('Connecting wallet...');
    
    setTimeout(() => {
        hideLoading();
        
        // Generate random wallet address
        walletAddress = generateWalletAddress();
        isConnected = true;
        
        // Update UI
        document.getElementById('user-address').textContent = formatAddress(walletAddress);
        document.getElementById('wallet-address').textContent = formatAddress(walletAddress);
        document.getElementById('referral-link').value = `https://meshconnect.io/ref/${walletAddress.substring(0, 8)}`;
        
        // Initialize dashboard data
        initDashboardData();
        
        // Show dashboard
        dashboard.classList.remove('hidden');
        
        // Hide connect buttons
        connectWalletBtn.classList.add('hidden');
        loginBtn.classList.add('hidden');
        
        // Close modal
        closeModal(walletModal);
        
        // Show success message
        showToast(`Connected with ${capitalizeFirstLetter(walletType)} Wallet`, 'success');
        
        // Scroll to dashboard
        dashboard.scrollIntoView({ behavior: 'smooth' });
    }, 1500);
}

// Disconnect wallet
function disconnectWallet() {
    isConnected = false;
    
    // Stop sharing if active
    if (isSharingEnabled) {
        stopSharing();
        sharingToggle.checked = false;
        isSharingEnabled = false;
    }
    
    // Hide dashboard
    dashboard.classList.add('hidden');
    
    // Show connect buttons
    connectWalletBtn.classList.remove('hidden');
    loginBtn.classList.remove('hidden');
    
    // Reset data
    walletAddress = '';
    userPoints = 0;
    meshBalance = 0;
    ethBalance = 0;
    referralCount = 0;
    referralEarnings = 0;
    bandwidthShared = 0;
    
    // Show success message
    showToast('Wallet disconnected', 'info');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Login with email
function loginWithEmail() {
    showLoading('Logging in...');
    
    setTimeout(() => {
        hideLoading();
        
        // Generate random wallet address
        walletAddress = generateWalletAddress();
        isConnected = true;
        
        // Update UI
        document.getElementById('user-address').textContent = formatAddress(walletAddress);
        document.getElementById('wallet-address').textContent = formatAddress(walletAddress);
        document.getElementById('referral-link').value = `https://meshconnect.io/ref/${walletAddress.substring(0, 8)}`;
        
        // Initialize dashboard data
        initDashboardData();
        
        // Show dashboard
        dashboard.classList.remove('hidden');
        
        // Hide connect buttons
        connectWalletBtn.classList.add('hidden');
        loginBtn.classList.add('hidden');
        
        // Close modal
        closeModal(loginModal);
        
        // Reset form
        emailLoginForm.reset();
        passwordGroup.classList.remove('hidden');
        otpGroup.classList.add('hidden');
        emailLoginBtn.classList.remove('hidden');
        verifyOtpBtn.classList.add('hidden');
        
        // Show success message
        showToast('Logged in successfully', 'success');
        
        // Scroll to dashboard
        dashboard.scrollIntoView({ behavior: 'smooth' });
    }, 1500);
}

// Initialize dashboard data
function initDashboardData() {
    // Generate random data
    userPoints = Math.floor(Math.random() * 5000) + 1000;
    meshBalance = (Math.random() * 100).toFixed(2);
    ethBalance = (Math.random() * 0.5).toFixed(4);
    referralCount = Math.floor(Math.random() * 10);
    referralEarnings = (Math.random() * 50).toFixed(2);
    bandwidthShared = Math.floor(Math.random() * 100) + 10;
    
    // Update UI
    document.getElementById('user-points').textContent = formatNumber(userPoints);
    document.getElementById('user-bandwidth').textContent = `${bandwidthShared} GB`;
    document.getElementById('user-earnings').textContent = `$${(userPoints * 0.01).toFixed(2)}`;
    document.getElementById('user-referrals').textContent = referralCount;
    document.getElementById('mesh-balance').textContent = `${meshBalance} MESH`;
    document.getElementById('eth-balance').textContent = `${ethBalance} ETH`;
    document.getElementById('usd-value').textContent = `$${(meshBalance * 0.05).toFixed(2)}`;
    document.getElementById('total-referrals').textContent = referralCount;
    document.getElementById('referral-earnings').textContent = `${referralEarnings} MESH`;
    
    // Initialize earnings chart
    initEarningsChart();
}

// Start bandwidth sharing
function startSharing() {
    if (currentBandwidth <= 0) {
        showToast('Please allocate bandwidth before enabling sharing', 'warning');
        sharingToggle.checked = false;
        isSharingEnabled = false;
        return;
    }
    
    statusDot.classList.add('active');
    statusText.textContent = 'Online';
    updateBandwidthStatus();
    
    // Start speed simulation
    speedInterval = setInterval(() => {
        updateBandwidthStatus();
        updateEarnings();
    }, 5000);
    
    showToast('Bandwidth sharing enabled', 'success');
}

// Stop bandwidth sharing
function stopSharing() {
    statusDot.classList.remove('active');
    statusText.textContent = 'Offline';
    currentSpeed.textContent = '0 Mbps';
    
    // Stop speed simulation
    clearInterval(speedInterval);
    
    showToast('Bandwidth sharing disabled', 'info');
}

// Update bandwidth status
function updateBandwidthStatus() {
    const baseSpeed = 10; // Base speed in Mbps
    const maxSpeed = 100; // Max speed in Mbps
    const variability = 0.2; // 20% variability
    
    // Calculate speed based on bandwidth allocation
    const allocatedSpeed = (baseSpeed + ((maxSpeed - baseSpeed) * (currentBandwidth / 100)));
    const randomFactor = 1 + ((Math.random() * 2 - 1) * variability);
    const speed = (allocatedSpeed * randomFactor).toFixed(1);
    
    currentSpeed.textContent = `${speed} Mbps`;
}

// Update earnings
function updateEarnings() {
    // Calculate points earned based on bandwidth and speed
    const speedValue = parseFloat(currentSpeed.textContent);
    const pointsEarned = Math.floor((speedValue / 10) * (currentBandwidth / 100) * 5);
    
    // Update user points
    userPoints += pointsEarned;
    document.getElementById('user-points').textContent = formatNumber(userPoints);
    document.getElementById('user-earnings').textContent = `$${(userPoints * 0.01).toFixed(2)}`;
    
    // Update bandwidth shared
    const bandwidthIncrement = (speedValue * 0.01).toFixed(2); // Convert Mbps to GB for this update
    bandwidthShared = (parseFloat(bandwidthShared) + parseFloat(bandwidthIncrement)).toFixed(2);
    document.getElementById('user-bandwidth').textContent = `${bandwidthShared} GB`;
    
    // Update chart
    updateEarningsChart(pointsEarned, bandwidthIncrement);
}

// Initialize earnings chart
function initEarningsChart() {
    const ctx = document.getElementById('earnings-chart').getContext('2d');
    
    // Generate dates for the last 7 days
    const dates = [];
    const pointsData = [];
    const bandwidthData = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        
        // Generate random data
        pointsData.push(Math.floor(Math.random() * 500) + 100);
        bandwidthData.push(Math.floor(Math.random() * 10) + 1);
    }
    
    // Create chart
    earningsChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'Points Earned',
                    data: pointsData,
                    backgroundColor: 'rgba(75, 192, 192, 0.7)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1,
                    yAxisID: 'y'
                },
                {
                    label: 'Data Shared (GB)',
                    data: bandwidthData,
                    backgroundColor: 'rgba(54, 162, 235, 0.7)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Points'
                    },
                    grid: {
                        display: true,
                        color: 'rgba(200, 200, 200, 0.1)'
                    }
                },
                y1: {
                    beginAtZero: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'GB'
                    },
                    grid: {
                        display: false
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            }
        }
    });
}

// Update earnings chart
function updateEarningsChart(points, bandwidth) {
    // Add new data point
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Check if today is already in the chart
    const lastIndex = earningsChart.data.labels.length - 1;
    if (earningsChart.data.labels[lastIndex] === today) {
        // Update today's data
        earningsChart.data.datasets[0].data[lastIndex] += points;
        earningsChart.data.datasets[1].data[lastIndex] += parseFloat(bandwidth);
    } else {
        // Add new day
        earningsChart.data.labels.push(today);
        earningsChart.data.datasets[0].data.push(points);
        earningsChart.data.datasets[1].data.push(parseFloat(bandwidth));
        
        // Remove oldest day if more than 7 days
        if (earningsChart.data.labels.length > 7) {
            earningsChart.data.labels.shift();
            earningsChart.data.datasets[0].data.shift();
            earningsChart.data.datasets[1].data.shift();
        }
    }
    
    // Update chart
    earningsChart.update();
}

// Initialize tokenomics chart
function initTokenomicsChart() {
    const ctx = document.getElementById('tokenomics-chart');
    if (!ctx) return;
    
    tokenomicsChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [
                'Community Rewards (40%)',
                'Team & Advisors (15%)',
                'Development Fund (20%)',
                'Marketing (10%)',
                'Liquidity (10%)',
                'Reserve (5%)'
            ],
            datasets: [{
                data: [40, 15, 20, 10, 10, 5],
                backgroundColor: [
                    '#4361ee',
                    '#3a0ca3',
                    '#4cc9f0',
                    '#f72585',
                    '#7209b7',
                    '#560bad'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.raw}%`;
                        }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

// Update claim modal
function updateClaimModal() {
    document.getElementById('available-points').textContent = formatNumber(userPoints);
    document.getElementById('mesh-equivalent').textContent = `${(userPoints / 100).toFixed(2)} MESH`;
    document.getElementById('usd-equivalent').textContent = `$${(userPoints * 0.01).toFixed(2)}`;
    
    // Reset form
    claimSlider.value = 0;
    claimAmount.value = '';
    claimToSelect.value = 'wallet';
    exchangeAddressGroup.classList.add('hidden');
    document.getElementById('claim-mesh-amount').textContent = '0 MESH';
}

// Update claim summary
function updateClaimSummary(points) {
    const meshAmount = (points / 100).toFixed(2);
    document.getElementById('claim-mesh-amount').textContent = `${meshAmount} MESH`;
}

// Process claim
function processClaim() {
    const pointsToRedeem = parseInt(claimAmount.value) || 0;
    
    if (pointsToRedeem < 1000) {
        showToast('Minimum claim amount is 1000 points', 'error');
        return;
    }
    
    if (pointsToRedeem > userPoints) {
        showToast('You don\'t have enough points', 'error');
        return;
    }
    
    const claimTo = claimToSelect.value;
    let targetAddress = walletAddress;
    
    if (claimTo === 'exchange') {
        targetAddress = document.getElementById('exchange-address').value;
        if (!targetAddress) {
            showToast('Please enter an exchange address', 'error');
            return;
        }
    }
    
    showLoading('Processing claim...');
    
    setTimeout(() => {
        hideLoading();
        
        // Update user points
        userPoints -= pointsToRedeem;
        document.getElementById('user-points').textContent = formatNumber(userPoints);
        document.getElementById('user-earnings').textContent = `$${(userPoints * 0.01).toFixed(2)}`;
        
        // Update MESH balance
        const meshAmount = pointsToRedeem / 100;
        meshBalance = (parseFloat(meshBalance) + meshAmount).toFixed(2);
        document.getElementById('mesh-balance').textContent = `${meshBalance} MESH`;
        document.getElementById('usd-value').textContent = `$${(meshBalance * 0.05).toFixed(2)}`;
        
        // Close modal
        closeModal(claimModal);
        
        // Show success message
        showToast(`Successfully claimed ${meshAmount} MESH`, 'success');
    }, 2000);
}

// Start OTP countdown
function startOtpCountdown() {
    let seconds = 60;
    otpCountdown.textContent = seconds;
    
    clearInterval(countdownInterval);
    countdownInterval = setInterval(() => {
        seconds--;
        otpCountdown.textContent = seconds;
        
        if (seconds <= 0) {
            clearInterval(countdownInterval);
            otpCountdown.textContent = '0';
        }
    }, 1000);
}

// Show loading overlay
function showLoading(message = 'Processing...') {
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingText = document.querySelector('.loading-text');
    
    loadingText.textContent = message;
    loadingOverlay.classList.remove('hidden');
    loadingOverlay.classList.add('active');
}

// Hide loading overlay
function hideLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    
    loadingOverlay.classList.remove('active');
    setTimeout(() => {
        loadingOverlay.classList.add('hidden');
    }, 300);
}

// Show toast notification
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Set icon based on type
    let icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    if (type === 'error') icon = 'exclamation-circle';
    if (type === 'warning') icon = 'exclamation-triangle';
    
    // Set title based on type
    let title = 'Information';
    if (type === 'success') title = 'Success';
    if (type === 'error') title = 'Error';
    if (type === 'warning') title = 'Warning';
    
    // Create toast content
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas fa-${icon}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add toast to container
    toastContainer.appendChild(toast);
    
    // Add close event listener
    const closeButton = toast.querySelector('.toast-close');
    closeButton.addEventListener('click', () => {
        removeToast(toast);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        removeToast(toast);
    }, 5000);
}

// Remove toast notification
function removeToast(toast) {
    toast.classList.add('removing');
    
    // Remove from DOM after animation
    setTimeout(() => {
        toast.remove();
    }, 300);
}

// Copy to clipboard
function copyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
}

// Format wallet address
function formatAddress(address) {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

// Generate random wallet address
function generateWalletAddress() {
    const chars = '0123456789abcdef';
    let result = '0x';
    for (let i = 0; i < 40; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Capitalize first letter
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}