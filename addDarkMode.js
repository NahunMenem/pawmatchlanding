const fs = require("fs");
let content = fs.readFileSync("index.html", "utf-8");

// Enable tailwind dark mode class
if(!content.includes('darkMode: "class",')) {
    content = content.replace('theme: {', 'darkMode: "class",\n            theme: {');
}

// Remove hardcoded background styling
content = content.replace('background-color: #FAFAFA;', '');

// Global body classes to include dark mode setup
content = content.replace(/<body class="(.+?)">/g, (match, p1) => {
    let newClass = p1.replace("text-gray-800", "text-gray-800 dark:text-gray-200");
    if(!newClass.includes("dark:bg-gray-900")) {
         newClass += " bg-gray-50 dark:bg-gray-900 transition-colors duration-500";
    }
    return `<body class="${newClass}">`;
});

// Regex replaces to add dark variations
const replacements = [
    {regex: /\bbg-white\b/g, new: "bg-white dark:bg-gray-800 dark:border-gray-700"},
    {regex: /\bbg-gray-50\b/g, new: "bg-gray-50 dark:bg-gray-900/50"},
    {regex: /\bbg-gray-100\b/g, new: "bg-gray-100 dark:bg-gray-700"},
    {regex: /\btext-dark\b/g, new: "text-dark dark:text-white"},
    {regex: /\btext-gray-600\b/g, new: "text-gray-600 dark:text-gray-300"},
    {regex: /\btext-gray-500\b/g, new: "text-gray-500 dark:text-gray-400"},
    {regex: /\bborder-gray-100\b/g, new: "border-gray-100 dark:border-gray-700"},
];

replacements.forEach(r => {
    content = content.replace(r.regex, (match) => {
        // Prevent double replacement if script is run twice
        return r.new;
    });
});

// Special handling for glass-panel and mockups (adding custom CSS)
if (!content.includes('.dark .glass-panel')) {
    content = content.replace(/.glass-panel \{([^}]*)\}/g, '.glass-panel {$1}\n        .dark .glass-panel {\n            background: rgba(31, 41, 55, 0.8);\n            border: 1px solid rgba(255, 255, 255, 0.1);\n        }');
}
if (!content.includes('.dark .phone-mockup')) {
    content = content.replace(/.phone-mockup \{([^}]*)\}/g, '.phone-mockup {$1}\n        .dark .phone-mockup { background-color: #1f2937; border-color: #4b5563; }');
}

// Add Theme Toggle Script logic
if (!content.includes('toggleDarkMode')) {
    const script = `
    <!-- Dark Mode Script -->
    <script>
        const themeToggleBtn = document.getElementById('theme-toggle');
        const themeIcon = document.getElementById('theme-icon');
        const htmlElement = document.documentElement;

        function updateIcon() {
            if (htmlElement.classList.contains('dark')) {
                themeIcon.className = 'bi bi-sun-fill text-yellow-400';
            } else {
                themeIcon.className = 'bi bi-moon-stars-fill text-primary-500';
            }
        }

        function toggleDarkMode() {
            if (htmlElement.classList.contains('dark')) {
                htmlElement.classList.remove('dark');
                localStorage.setItem('theme', 'light');
            } else {
                htmlElement.classList.add('dark');
                localStorage.setItem('theme', 'dark');
            }
            updateIcon();
        }

        // Initialize state
        if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            htmlElement.classList.add('dark');
        }
        
        // Setup Event Listener after DOM Load
        document.addEventListener('DOMContentLoaded', () => {
            const btn = document.getElementById('theme-toggle');
            if(btn) {
                btn.addEventListener('click', toggleDarkMode);
                updateIcon(); // Initial sync
            }
        });
    </script>
</body>`;
    content = content.replace('</body>', script);
}

// Add Toggle Button to Navbar
if (!content.includes('theme-toggle')) {
    // Find the navbar buttons area
    const toggleBtnHTML = `
                <button id="theme-toggle" class="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-600 shadow-sm">
                    <i id="theme-icon" class="bi bi-moon-stars-fill"></i>
                </button>`;
    
    // Replace the opening of the flex container for navbar actions
    content = content.replace(/<div class="flex items-center gap-4">/, '<div class="flex items-center gap-3 md:gap-4">\n' + toggleBtnHTML);
}

// Ensure the initial rendering flash is mitigated by checking localStorage in <head>
if (!content.includes('prefers-color-scheme: dark')) {
    const earlyScript = `
    <!-- Early Dark Mode Check to prevent flash -->
    <script>
        if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        }
    </script>
</head>`;
    content = content.replace('</head>', earlyScript);
}

fs.writeFileSync("index.html", content);
console.log("Dark mode integrated successfully!");
