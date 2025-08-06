// Wallet Manager for MeshConnect

class WalletManager {
    constructor() {
        // Wallet state
        this.isConnected = false;
        this.currentWallet = null;
        this.walletAddress = '';
        this.chainId = null;
        this.balance = 0;
        
        // Supported wallets
        this.supportedWallets = [
            { name: 'MetaMask', id: 'metamask', icon: 'fa-brands fa-ethereum', available: false },
            { name: 'Coinbase', id: 'coinbase', icon: 'fa-solid fa-coins', available: false },
            { name: 'WalletConnect', id: 'walletconnect', icon: 'fa-solid fa-wallet', available: false },
            { name: 'Trust Wallet', id: 'trustwallet', icon: 'fa-solid fa-shield-halved', available: false }
        ];
        
        // Network configuration
        this.networks = {
            ethereum: {
                chainId: '0x1',
                chainName: 'Ethereum Mainnet',
                nativeCurrency: {
                    name: 'Ether',
                    symbol: 'ETH',
                    decimals: 18
                },
                rpcUrls: ['https://mainnet.infura.io/v3/'],
                blockExplorerUrls: ['https://etherscan.io']
            },
            polygon: {
                chainId: '0x89',
                chainName: 'Polygon Mainnet',
                nativeCurrency: {
                    name: 'MATIC',
                    symbol: 'MATIC',
                    decimals: 18
                },
                rpcUrls: ['https://polygon-rpc.com/'],
                blockExplorerUrls: ['https://polygonscan.com']
            }
        };
        
        // Event listeners
        this.eventListeners = {
            connect: [],
            disconnect: [],
            accountsChanged: [],
            chainChanged: []
        };
    }
    
    // Initialize wallet detection
    async init() {
        console.log('Initializing wallet detection...');
        
        // Check for MetaMask
        if (window.ethereum && window.ethereum.isMetaMask) {
            this.supportedWallets[0].available = true;
            console.log('MetaMask detected');
        }
        
        // Check for Coinbase
        if (window.ethereum && window.ethereum.isCoinbaseWallet) {
            this.supportedWallets[1].available = true;
            console.log('Coinbase Wallet detected');
        }
        
        // WalletConnect is always available as it's a fallback
        this.supportedWallets[2].available = true;
        
        // Check for Trust Wallet
        if (window.ethereum && window.ethereum.isTrust) {
            this.supportedWallets[3].available = true;
            console.log('Trust Wallet detected');
        }
        
        // Setup event listeners for wallet changes
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                console.log('accountsChanged', accounts);
                if (accounts.length === 0) {
                    this.disconnect();
                } else {
                    this.walletAddress = accounts[0];
                    this.triggerEvent('accountsChanged', accounts);
                }
            });
            
            window.ethereum.on('chainChanged', (chainId) => {
                console.log('chainChanged', chainId);
                this.chainId = chainId;
                this.triggerEvent('chainChanged', chainId);
            });
            
            window.ethereum.on('disconnect', () => {
                console.log('Provider disconnected');
                this.disconnect();
            });
        }
        
        // Check if already connected
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) {
                    this.walletAddress = accounts[0];
                    this.chainId = await window.ethereum.request({ method: 'eth_chainId' });
                    this.isConnected = true;
                    this.currentWallet = this.detectCurrentWallet();
                    console.log('Already connected to', this.currentWallet, 'with address', this.walletAddress);
                    this.triggerEvent('connect', { wallet: this.currentWallet, address: this.walletAddress });
                }
            } catch (error) {
                console.error('Error checking existing connection:', error);
            }
        }
        
        return this.supportedWallets;
    }
    
    // Detect which wallet is currently being used
    detectCurrentWallet() {
        if (!window.ethereum) return null;
        
        if (window.ethereum.isMetaMask) return 'metamask';
        if (window.ethereum.isCoinbaseWallet) return 'coinbase';
        if (window.ethereum.isTrust) return 'trustwallet';
        
        return 'walletconnect';
    }
    
    // Connect to wallet
    async connect(walletId) {
        console.log('Connecting to wallet:', walletId);
        
        if (!window.ethereum && walletId !== 'walletconnect') {
            console.error('No Ethereum provider found');
            return { success: false, error: 'No Ethereum provider found' };
        }
        
        try {
            let provider = window.ethereum;
            
            // Handle different wallet connections
            switch (walletId) {
                case 'metamask':
                    if (!window.ethereum.isMetaMask) {
                        return { success: false, error: 'MetaMask not installed' };
                    }
                    break;
                    
                case 'coinbase':
                    if (!window.ethereum.isCoinbaseWallet) {
                        // Redirect to Coinbase Wallet app or extension install
                        window.open('https://www.coinbase.com/wallet', '_blank');
                        return { success: false, error: 'Coinbase Wallet not installed' };
                    }
                    break;
                    
                case 'trustwallet':
                    if (!window.ethereum.isTrust) {
                        // Redirect to Trust Wallet app or extension install
                        window.open('https://trustwallet.com', '_blank');
                        return { success: false, error: 'Trust Wallet not installed' };
                    }
                    break;
                    
                case 'walletconnect':
                    // In a real implementation, we would initialize WalletConnect here
                    console.log('WalletConnect would be initialized here');
                    // For demo purposes, we'll simulate a successful connection
                    this.simulateWalletConnectConnection();
                    return { success: true, address: this.walletAddress };
                    
                default:
                    return { success: false, error: 'Unsupported wallet' };
            }
            
            // Request account access
            const accounts = await provider.request({ method: 'eth_requestAccounts' });
            this.walletAddress = accounts[0];
            this.chainId = await provider.request({ method: 'eth_chainId' });
            this.isConnected = true;
            this.currentWallet = walletId;
            
            // Get balance
            await this.updateBalance();
            
            console.log('Connected to', walletId, 'with address', this.walletAddress);
            this.triggerEvent('connect', { wallet: walletId, address: this.walletAddress });
            
            return { success: true, address: this.walletAddress };
        } catch (error) {
            console.error('Error connecting to wallet:', error);
            return { success: false, error: error.message };
        }
    }
    
    // Simulate WalletConnect connection for demo purposes
    simulateWalletConnectConnection() {
        // Generate a random Ethereum address
        this.walletAddress = '0x' + Array.from({length: 40}, () => 
            '0123456789abcdef'[Math.floor(Math.random() * 16)]
        ).join('');
        
        this.chainId = '0x1'; // Ethereum Mainnet
        this.isConnected = true;
        this.currentWallet = 'walletconnect';
        
        // Simulate balance
        this.balance = (Math.random() * 10).toFixed(4);
        
        console.log('Simulated WalletConnect connection with address', this.walletAddress);
        this.triggerEvent('connect', { wallet: 'walletconnect', address: this.walletAddress });
    }
    
    // Disconnect wallet
    async disconnect() {
        console.log('Disconnecting wallet');
        
        // If using WalletConnect, we would call disconnect method here
        if (this.currentWallet === 'walletconnect') {
            // In a real implementation, we would call the WalletConnect disconnect method
            console.log('WalletConnect would be disconnected here');
        }
        
        this.isConnected = false;
        this.currentWallet = null;
        this.walletAddress = '';
        this.chainId = null;
        this.balance = 0;
        
        this.triggerEvent('disconnect');
        
        return { success: true };
    }
    
    // Update wallet balance
    async updateBalance() {
        if (!this.isConnected || !window.ethereum) return 0;
        
        try {
            const balance = await window.ethereum.request({
                method: 'eth_getBalance',
                params: [this.walletAddress, 'latest']
            });
            
            // Convert from wei to ether
            this.balance = parseInt(balance, 16) / 1e18;
            return this.balance;
        } catch (error) {
            console.error('Error getting balance:', error);
            return 0;
        }
    }
    
    // Switch network
    async switchNetwork(networkId) {
        if (!this.isConnected || !window.ethereum) {
            return { success: false, error: 'No wallet connected' };
        }
        
        const network = this.networks[networkId];
        if (!network) {
            return { success: false, error: 'Unsupported network' };
        }
        
        try {
            // Try to switch to the network
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: network.chainId }]
            });
            
            return { success: true };
        } catch (error) {
            // If the network is not added to the wallet, add it
            if (error.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [network]
                    });
                    return { success: true };
                } catch (addError) {
                    console.error('Error adding network:', addError);
                    return { success: false, error: addError.message };
                }
            }
            
            console.error('Error switching network:', error);
            return { success: false, error: error.message };
        }
    }
    
    // Format address for display (0x1234...5678)
    formatAddress(address = this.walletAddress) {
        if (!address) return '';
        return address.slice(0, 6) + '...' + address.slice(-4);
    }
    
    // Format balance with 4 decimal places
    formatBalance(balance = this.balance) {
        return parseFloat(balance).toFixed(4);
    }
    
    // Add event listener
    on(event, callback) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].push(callback);
        }
    }
    
    // Remove event listener
    off(event, callback) {
        if (this.eventListeners[event]) {
            this.eventListeners[event] = this.eventListeners[event].filter(cb => cb !== callback);
        }
    }
    
    // Trigger event
    triggerEvent(event, data) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => callback(data));
        }
    }
    
    // Get wallet info
    getInfo() {
        return {
            isConnected: this.isConnected,
            currentWallet: this.currentWallet,
            walletAddress: this.walletAddress,
            formattedAddress: this.formatAddress(),
            chainId: this.chainId,
            balance: this.balance,
            formattedBalance: this.formatBalance()
        };
    }
}

// Initialize wallet manager when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    // Create global wallet manager instance
    window.walletManager = new WalletManager();
    
    // Initialize wallet detection
    await window.walletManager.init();
    
    // Setup wallet connection buttons
    setupWalletButtons();
});

// Setup wallet connection buttons
function setupWalletButtons() {
    const walletOptions = document.querySelectorAll('.wallet-option');
    const connectWalletBtn = document.getElementById('connect-wallet-btn');
    const mobileConnectWalletBtn = document.getElementById('mobile-connect-wallet');
    const disconnectBtn = document.getElementById('disconnect-btn');
    
    // Setup wallet option buttons
    walletOptions.forEach(option => {
        option.addEventListener('click', async () => {
            const walletId = option.getAttribute('data-wallet');
            const result = await window.walletManager.connect(walletId);
            
            if (result.success) {
                // Close wallet modal
                const walletModal = document.getElementById('wallet-modal');
                walletModal.classList.remove('active');
                
                // Update UI
                updateWalletUI();
                
                // Show success message
                showToast(`Connected to ${walletId.charAt(0).toUpperCase() + walletId.slice(1)} Wallet`, 'success');
            } else {
                // Show error message
                showToast(result.error || 'Failed to connect wallet', 'error');
            }
        });
    });
    
    // Setup disconnect button
    if (disconnectBtn) {
        disconnectBtn.addEventListener('click', async () => {
            const result = await window.walletManager.disconnect();
            
            if (result.success) {
                // Update UI
                updateWalletUI();
                
                // Show success message
                showToast('Wallet disconnected', 'info');
            }
        });
    }
    
    // Listen for wallet connection events
    window.walletManager.on('connect', () => {
        updateWalletUI();
    });
    
    window.walletManager.on('disconnect', () => {
        updateWalletUI();
    });
    
    window.walletManager.on('accountsChanged', () => {
        updateWalletUI();
    });
    
    window.walletManager.on('chainChanged', () => {
        updateWalletUI();
    });
}

// Update UI based on wallet connection status
function updateWalletUI() {
    const walletInfo = window.walletManager.getInfo();
    const connectWalletBtn = document.getElementById('connect-wallet-btn');
    const mobileConnectWalletBtn = document.getElementById('mobile-connect-wallet');
    const loginBtn = document.getElementById('login-btn');
    const mobileLoginBtn = document.getElementById('mobile-login');
    const disconnectBtn = document.getElementById('disconnect-btn');
    const dashboard = document.getElementById('dashboard');
    
    if (walletInfo.isConnected) {
        // Update address display
        const userAddressElements = document.querySelectorAll('.user-address');
        userAddressElements.forEach(el => {
            el.textContent = walletInfo.formattedAddress;
        });
        
        // Update wallet address display
        const walletAddressElements = document.querySelectorAll('.wallet-address');
        walletAddressElements.forEach(el => {
            el.textContent = walletInfo.formattedAddress;
        });
        
        // Update balance display
        const balanceElements = document.querySelectorAll('.eth-balance');
        balanceElements.forEach(el => {
            el.textContent = `${walletInfo.formattedBalance} ETH`;
        });
        
        // Update referral link
        const referralLinkElements = document.querySelectorAll('.referral-link input');
        referralLinkElements.forEach(el => {
            el.value = `https://meshconnect.io/ref/${walletInfo.walletAddress.substring(2, 10)}`;
        });
        
        // Show dashboard if it exists
        if (dashboard) {
            dashboard.classList.remove('hidden');
        }
        
        // Hide connect buttons, show disconnect button
        if (connectWalletBtn) connectWalletBtn.classList.add('hidden');
        if (mobileConnectWalletBtn) mobileConnectWalletBtn.classList.add('hidden');
        if (loginBtn) loginBtn.classList.add('hidden');
        if (mobileLoginBtn) mobileLoginBtn.classList.add('hidden');
        if (disconnectBtn) disconnectBtn.classList.remove('hidden');
        
        // Initialize dashboard data
        initDashboardData();
    } else {
        // Hide dashboard if it exists
        if (dashboard) {
            dashboard.classList.add('hidden');
        }
        
        // Show connect buttons, hide disconnect button
        if (connectWalletBtn) connectWalletBtn.classList.remove('hidden');
        if (mobileConnectWalletBtn) mobileConnectWalletBtn.classList.remove('hidden');
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (mobileLoginBtn) mobileLoginBtn.classList.remove('hidden');
        if (disconnectBtn) disconnectBtn.classList.add('hidden');
    }
}

// Initialize dashboard data
function initDashboardData() {
    // This function would be implemented in script.js
    if (typeof window.initDashboardData === 'function') {
        window.initDashboardData();
    }
}

// Show toast notification
function showToast(message, type = 'info') {
    // This function would be implemented in script.js
    if (typeof window.showToast === 'function') {
        window.showToast(message, type);
    } else {
        console.log(`${type.toUpperCase()}: ${message}`);
    }
}