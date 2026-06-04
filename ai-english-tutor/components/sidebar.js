// components/sidebar.js — Application Navigation Sidebar

export function renderSidebar(userProfile, activeView) {
    const menuItems = [
        { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
        { id: "voice-chat", label: "Free Talk (Voice)", icon: "mic" },
        { id: "roleplay", label: "Roleplay Scenarios", icon: "users" },
        { id: "lesson", label: "Daily Lesson", icon: "book-open" },
        { id: "drill", label: "Speaking Drills", icon: "volume-2" },
        { id: "read-aloud", label: "Read Aloud", icon: "book-open-check" },
        { id: "grammar", label: "Grammar Checker", icon: "spell-check" },
        { id: "vocabulary", label: "Vocabulary Bank", icon: "languages" },
        { id: "settings", label: "Settings", icon: "settings" }
    ];

    const currentLevel = Math.floor(userProfile.xp / 500) + 1;
    const nameInitial = userProfile.name ? userProfile.name.charAt(0).toUpperCase() : "S";

    const menuHtml = menuItems.map(item => {
        const isActive = item.id === activeView ? "active" : "";
        return `
            <li class="menu-item ${isActive}" data-view="${item.id}">
                <button aria-label="Go to ${item.label}">
                    <i data-lucide="${item.icon}"></i>
                    <span>${item.label}</span>
                </button>
            </li>
        `;
    }).join("");

    return `
        <div class="sidebar-logo">
            <div class="logo-orb"></div>
            <span class="logo-text">ARIA</span>
        </div>
        <ul class="sidebar-menu">
            ${menuHtml}
        </ul>
        <div class="sidebar-profile">
            <div class="profile-card-mini">
                <div class="profile-avatar">${nameInitial}</div>
                <div class="profile-info">
                    <span class="profile-name">${userProfile.name || "Student"}</span>
                    <span class="profile-level">Level ${currentLevel} Tutor</span>
                </div>
            </div>
        </div>
    `;
}

export function bindSidebarEvents(sidebarContainer, navigateCallback) {
    const items = sidebarContainer.querySelectorAll(".menu-item");
    items.forEach(item => {
        item.addEventListener("click", () => {
            const targetView = item.getAttribute("data-view");
            if (navigateCallback) {
                navigateCallback(targetView);
            }
        });
    });
}
