// Build context menu with folder sub-menus
chrome.runtime.onInstalled.addListener(() => {
    buildContextMenu();
});

// Rebuild menu when bookmarks change
chrome.bookmarks.onCreated.addListener(rebuildIfFolder);
chrome.bookmarks.onRemoved.addListener(buildContextMenu);
chrome.bookmarks.onChanged.addListener(buildContextMenu);
chrome.bookmarks.onMoved.addListener(buildContextMenu);

function rebuildIfFolder(id, bookmark) {
    // Only rebuild if a folder was created (no url = folder)
    if (!bookmark.url) buildContextMenu();
}

function buildContextMenu() {
    chrome.contextMenus.removeAll(() => {
        // Parent menu item
        chrome.contextMenus.create({
            id: 'bookmark-parent',
            title: 'Bookmark this tab',
            contexts: ['page']
        });

        // Build folder sub-menus from bookmark tree
        chrome.bookmarks.getTree((tree) => {
            const roots = tree[0].children || [];
            roots.forEach(root => {
                createFolderMenus(root, 'bookmark-parent');
            });
        });
    });
}

function createFolderMenus(node, parentMenuId) {
    // Only process folders (no url)
    if (node.url) return;

    const menuId = 'folder-' + node.id;
    const title = node.title || 'Bookmarks';

    chrome.contextMenus.create({
        id: menuId,
        title: title,
        parentId: parentMenuId,
        contexts: ['page']
    });

    // Recursively add subfolders
    const subfolders = (node.children || []).filter(c => !c.url);
    subfolders.forEach(child => {
        createFolderMenus(child, menuId);
    });
}

function isSafeUrl(url) {
    if (!url) return false;
    try {
        const parsed = new URL(url);
        const allowed = ['http:', 'https:', 'ftp:', 'file:', 'chrome:', 'brave:', 'chrome-extension:', 'edge:'];
        return allowed.includes(parsed.protocol);
    } catch {
        return false;
    }
}

function flashBadge(tabId, text, color) {
    chrome.action.setBadgeText({ text, tabId });
    chrome.action.setBadgeBackgroundColor({ color, tabId });
    setTimeout(() => {
        chrome.action.setBadgeText({ text: '', tabId });
    }, 2000);
}

// Handle click — save bookmark to selected folder
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (!info.menuItemId.startsWith('folder-') || !tab) return;

    if (!isSafeUrl(tab.url)) {
        flashBadge(tab.id, '!', '#d93025');
        return;
    }

    const folderId = info.menuItemId.replace('folder-', '');

    chrome.bookmarks.search({ url: tab.url }, (existing) => {
        if (!chrome.runtime.lastError && existing && existing.some(b => b.parentId === folderId)) {
            flashBadge(tab.id, 'DUP', '#d97706');
            return;
        }

        chrome.bookmarks.create({
            parentId: folderId,
            title: tab.title || 'New Bookmark',
            url: tab.url
        }, () => {
            if (chrome.runtime.lastError) {
                console.error('Bookmark failed:', chrome.runtime.lastError.message);
                flashBadge(tab.id, '!', '#d93025');
                return;
            }
            flashBadge(tab.id, '✓', '#6b6d6bff');
        });
    });
});
