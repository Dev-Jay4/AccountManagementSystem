// DOM Element Selectors
const accountForm = document.getElementById('accountForm');
const platformSelect = document.getElementById('platform');
const customPlatformGroup = document.getElementById('customPlatformGroup');
const customPlatformInput = document.getElementById('customPlatform');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const profileUrlInput = document.getElementById('profileUrl');
const accountsGrid = document.getElementById('accountsGrid');
const searchInput = document.getElementById('searchInput');
const accountCount = document.getElementById('accountCount');
const resetSamplesBtn = document.getElementById('resetSamplesBtn');

// Preloaded Sample Data Stack
const sampleAccounts = [
    {
        id: "sample-1",
        platform: "Facebook",
        username: "juan.delacruz@email.com",
        password: "PasswordSample123!",
        profileUrl: "https://facebook.com"
    },
    {
        id: "sample-2",
        platform: "GitHub",
        username: "dev_bicolano",
        password: "git_secure_pass_2026",
        profileUrl: "https://github.com"
    },
    {
        id: "sample-3",
        platform: "Brawl Stars",
        username: "SupercellGamer99",
        password: "spike_brawler_pass",
        profileUrl: ""
    }
];

// Initialize State: Load saved accounts, or inject sample items if empty
let accounts = JSON.parse(localStorage.getItem('userAccounts'));
if (!accounts || accounts.length === 0) {
    accounts = [...sampleAccounts];
    localStorage.setItem('userAccounts', JSON.stringify(accounts));
}

// Toggle custom input field visibility based on selection path
platformSelect.addEventListener('change', () => {
    if (platformSelect.value === 'Other') {
        customPlatformGroup.style.display = 'block';
        customPlatformInput.setAttribute('required', 'true');
    } else {
        customPlatformGroup.style.display = 'none';
        customPlatformInput.removeAttribute('required');
    }
});

// Create and Save New Account record
accountForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const finalPlatform = platformSelect.value === 'Other' ? customPlatformInput.value.trim() : platformSelect.value;
    
    const newAccount = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        platform: finalPlatform,
        username: usernameInput.value.trim(),
        password: passwordInput.value,
        profileUrl: profileUrlInput.value.trim()
    };

    accounts.push(newAccount);
    syncStorageAndRender();
    
    // Clear layout state fields completely
    accountForm.reset();
    customPlatformGroup.style.display = 'none';
    customPlatformInput.removeAttribute('required');
});

// Remove Account Card entry from core loop
function deleteAccount(id) {
    accounts = accounts.filter(account => account.id !== id);
    syncStorageAndRender();
}

// Manual Sample Reset Trigger Utility 
resetSamplesBtn.addEventListener('click', () => {
    if(confirm("Would you like to reset your data and load the sample accounts?")) {
        accounts = [...sampleAccounts];
        syncStorageAndRender();
    }
});

// Copy Data String using Document Clipboard Web API
function copyData(text, buttonElement) {
    navigator.clipboard.writeText(text).then(() => {
        const defaultText = buttonElement.textContent;
        buttonElement.textContent = 'Copied!';
        buttonElement.style.color = '#10b981';
        
        setTimeout(() => {
            buttonElement.textContent = defaultText;
            buttonElement.style.color = '';
        }, 1000);
    }).catch(err => console.error('Error copying text: ', err));
}

// Toggle view layout state between dots and plain characters
function togglePasswordVisibility(buttonElement, targetId) {
    const textSpan = document.getElementById(`pass-${targetId}`);
    const actualPassword = textSpan.getAttribute('data-password');
    
    if (textSpan.classList.contains('password-masked')) {
        textSpan.textContent = actualPassword;
        textSpan.classList.remove('password-masked');
        buttonElement.textContent = 'Hide';
    } else {
        textSpan.textContent = '••••••••';
        textSpan.classList.add('password-masked');
        buttonElement.textContent = 'Show';
    }
}

// Persist adjustments down to Local Storage layer
function syncStorageAndRender() {
    localStorage.setItem('userAccounts', JSON.stringify(accounts));
    renderDashboard(searchInput.value);
}

// Dynamic Rendering Dashboard Execution Loop
function renderDashboard(filterQuery = '') {
    accountsGrid.innerHTML = '';
    
    const displayList = accounts.filter(acc => 
        acc.platform.toLowerCase().includes(filterQuery.toLowerCase()) ||
        acc.username.toLowerCase().includes(filterQuery.toLowerCase())
    );

    accountCount.textContent = displayList.length;

    if (displayList.length === 0) {
        accountsGrid.innerHTML = `
            <div class="empty-state">
                ${filterQuery ? 'No matching accounts found.' : 'No accounts saved yet. Add your first entry above!'}
            </div>`;
        return;
    }

    // Modern color values associated with platform lookups
    const brandingColors = {
        facebook: '#1877f2',
        'twitter/x': '#1da1f2',
        github: '#24292e',
        linkedin: '#0077b5',
        google: '#ea4335',
        'brawl stars': '#f39c12'
    };

    displayList.forEach(acc => {
        const card = document.createElement('div');
        card.className = 'account-card';
        
        const lookKey = acc.platform.toLowerCase();
        const brandColor = brandingColors[lookKey] || '#64748b';
        
        card.style.borderLeftColor = brandColor;

        card.innerHTML = `
            <div class="card-body">
                <div class="card-header">
                    <span class="badge" style="background-color: ${brandColor}15; color: ${brandColor}">
                        ${acc.platform}
                    </span>
                </div>
                
                <!-- Username Layout Container Row -->
                <div class="credential-row">
                    <div>
                        <div class="credential-label">Username</div>
                        <div class="credential-value" title="${acc.username}">${acc.username}</div>
                    </div>
                    <button class="btn-inline-copy" onclick="copyData('${acc.username}', this)">Copy</button>
                </div>

                <!-- Password Layout Container Row -->
                <div class="credential-row">
                    <div>
                        <div class="credential-label">Password</div>
                        <div id="pass-${acc.id}" class="credential-value password-masked" data-password="${acc.password}">••••••••</div>
                    </div>
                    <div>
                        <button class="btn-inline-toggle" onclick="togglePasswordVisibility(this, '${acc.id}')">Show</button>
                        <button class="btn-inline-copy" onclick="copyData('${acc.password}', this)">Copy</button>
                    </div>
                </div>
            </div>
            
            <div class="card-actions">
                ${acc.profileUrl ? `<a href="${acc.profileUrl}" target="_blank" class="btn-action btn-visit">Visit</a>` : ''}
                <button class="btn-action btn-delete" onclick="deleteAccount('${acc.id}')">Delete</button>
            </div>
        `;
        accountsGrid.appendChild(card);
    });
}

// Map keypress queries to search event loops 
searchInput.addEventListener('input', (e) => {
    renderDashboard(e.target.value);
});

// App Initiation Entry Routine
renderDashboard();