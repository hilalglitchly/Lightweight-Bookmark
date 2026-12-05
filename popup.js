document.addEventListener('DOMContentLoaded', () => {
    const appContainer = document.getElementById('appContainer');
    const searchInput = document.getElementById('searchInput');
    const bookmarkList = document.getElementById('bookmarkList');
    const breadcrumbDiv = document.getElementById('breadcrumb');
    const settingsBtn = document.getElementById('settingsBtn');
    const addBookmarkBtn = document.getElementById('addBookmarkBtn');
    const newFolderBtn = document.getElementById('newFolderBtn');
    const toast = document.getElementById('toast');
    
    // Context Menu Elements
    const contextMenu = document.getElementById('contextMenu');
    const menuOpenNewTab = document.getElementById('menuOpenNewTab');
    const menuOpenAll = document.getElementById('menuOpenAll');
    const menuNewFolder = document.getElementById('menuNewFolder');
    const menuRename = document.getElementById('menuRename');
    const menuDelete = document.getElementById('menuDelete');
    let contextTarget = null; // { id, url, isFolder, liElement, title }

    // Modal Elements - Confirmation (Delete / Open All)
    const deleteModal = document.getElementById('deleteModal');
    const deleteModalTitle = document.getElementById('deleteModalTitle');
    const deleteModalDesc = document.getElementById('deleteModalDesc');
    const deleteModalCancel = document.getElementById('deleteModalCancel');
    const deleteModalConfirm = document.getElementById('deleteModalConfirm');
    const deleteModalIcon = deleteModal.querySelector('.modal-icon');
    let pendingConfirmAction = null;

    // Modal Elements - New Folder
    const newFolderModal = document.getElementById('newFolderModal');
    const newFolderLocation = document.getElementById('newFolderLocation');
    const newFolderInput = document.getElementById('newFolderInput');
    const newFolderCancel = document.getElementById('newFolderCancel');
    const newFolderConfirm = document.getElementById('newFolderConfirm');
    let newFolderParentId = null;
    let newFolderParentName = '';
    
    let currentIndex = -1;
    let currentFolderId = '1'; // Default fallback
    let currentFolderName = 'Bookmarks bar';
    let folderStack = []; // Array of {id, title}
    let isSearching = false;
    let pinnedFolderId = null;
    let toastTimeout = null;
    let lastFocusedElement = null;

    // Drag & Drop state
    let draggedItem = null;
    let draggedBookmarkId = null;
    let dropIndicator = null;



    // Toast Notification helper (supports optional action button such as Undo)
    function showToast(message, type = 'success', options = {}) {
        if (!toast) return;
        clearTimeout(toastTimeout);
        toast.textContent = '';

        const msgSpan = document.createElement('span');
        msgSpan.className = 'toast-message';
        msgSpan.textContent = message;
        toast.appendChild(msgSpan);

        const hasAction = Boolean(options.actionText && typeof options.onAction === 'function');
        if (hasAction) {
            const actionBtn = document.createElement('button');
            actionBtn.type = 'button';
            actionBtn.className = 'toast-action';
            actionBtn.textContent = options.actionText;
            actionBtn.addEventListener('click', () => {
                clearTimeout(toastTimeout);
                toast.className = 'toast';
                options.onAction();
            });
            toast.appendChild(actionBtn);
        }

        toast.className = `toast show${hasAction ? ' has-action' : ''} ${type === 'error' ? 'toast-error' : 'toast-success'}`;
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show', 'has-action');
        }, options.duration || 2200);
    }

    // Security: URL validation — block dangerous protocols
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

    // Open a validated bookmark URL in the current tab or a new background tab
    function openBookmark(url, inNewTab = false) {
        if (!isSafeUrl(url)) {
            showToast('Blocked: unsafe URL', 'error');
            return;
        }
        if (inNewTab) {
            chrome.tabs.create({ url, active: false });
            return;
        }
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.update(tabs[0].id, { url });
            }
        });
    }

    // Security: Create SVG elements without innerHTML
    function createSVGIcon(pathData, size = 16, fill = 'none', strokeFill = 'currentColor') {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('xmlns', ns);
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', fill);
        svg.setAttribute('stroke', strokeFill);
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        if (Array.isArray(pathData)) {
            pathData.forEach(d => {
                const path = document.createElementNS(ns, 'path');
                path.setAttribute('d', d);
                svg.appendChild(path);
            });
        } else {
            const path = document.createElementNS(ns, 'path');
            path.setAttribute('d', pathData);
            svg.appendChild(path);
        }
        return svg;
    }

    // SVG path data constants
    const PIN_PATHS = ['M12 17v5', 'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'];
    const CHEVRON_LEFT_PATH = 'm15 18-6-6 6-6';
    const FOLDER_PATH = 'M22 19A2 2 0 0119 22H5a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3H19a2 2 0 012 2Z';
    const TRASH_PATHS = ['M3 6h18', 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2', 'M10 11v6', 'M14 11v6'];
    const EXTERNAL_LINK_PATHS = ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'];

    function updatePinIcon() {
        const isPinned = currentFolderId === pinnedFolderId;
        settingsBtn.textContent = '';
        settingsBtn.appendChild(createSVGIcon(PIN_PATHS, 16, isPinned ? 'currentColor' : 'none'));
        settingsBtn.style.opacity = isPinned ? '1' : '';
    }

    // Disable add/folder buttons at root level (can't create items there)
    function updateAddButton() {
        const isRoot = currentFolderId === '0';
        addBookmarkBtn.style.display = isRoot ? 'none' : '';
        if (newFolderBtn) {
            newFolderBtn.style.display = isRoot ? 'none' : '';
        }
    }

    // Load default folder from storage
    chrome.storage.local.get(['defaultFolderId', 'defaultFolderName'], (result) => {
        if (result.defaultFolderId) {
            currentFolderId = result.defaultFolderId;
            currentFolderName = result.defaultFolderName || 'Bookmarks bar';
            pinnedFolderId = result.defaultFolderId;
        }
        fetchAndRenderFolder(currentFolderId);
        updatePinIcon();
        updateAddButton();
    });

    // Pin folder as home
    settingsBtn.addEventListener('click', () => {
        chrome.storage.local.set({
            defaultFolderId: currentFolderId,
            defaultFolderName: currentFolderName
        }, () => {
            pinnedFolderId = currentFolderId;
            updatePinIcon();
            showToast(`Pinned "${currentFolderName}" as Home`);
        });
    });

    // Hide context menu on click anywhere
    document.addEventListener('click', (e) => {
        if (e.target.closest('#contextMenu')) return;
        contextMenu.style.display = 'none';
    });

    // Context menu action: Open in New Tab
    menuOpenNewTab.addEventListener('click', () => {
        if (contextTarget && contextTarget.url) {
            openBookmark(contextTarget.url, true);
        }
        contextMenu.style.display = 'none';
    });

    function setBackgroundInert(isInert) {
        if (appContainer) appContainer.inert = isInert;
    }

    function restoreFocusAfterModal() {
        setBackgroundInert(false);
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
        lastFocusedElement = null;
    }

    // Modal Handlers: Confirmation (Delete / Open All)
    function openConfirmModal({ title, desc, confirmText = 'Confirm', isDanger = true, onConfirm }) {
        lastFocusedElement = document.activeElement;
        setBackgroundInert(true);
        deleteModalTitle.textContent = title;
        deleteModalDesc.textContent = desc;
        deleteModalConfirm.textContent = confirmText;
        deleteModalConfirm.className = isDanger ? 'modal-btn modal-btn-danger' : 'modal-btn modal-btn-primary';
        if (deleteModalIcon) {
            deleteModalIcon.className = isDanger ? 'modal-icon modal-icon-danger' : 'modal-icon modal-icon-accent';
            deleteModalIcon.textContent = '';
            deleteModalIcon.appendChild(createSVGIcon(isDanger ? TRASH_PATHS : EXTERNAL_LINK_PATHS, 18));
        }
        pendingConfirmAction = onConfirm;
        deleteModal.style.display = 'flex';
        setTimeout(() => {
            deleteModalCancel.focus();
        }, 50);
    }

    function openDeleteModal(target) {
        if (!target || !target.id) return;
        const title = target.isFolder ? 'Delete Folder?' : 'Delete Bookmark?';
        const desc = target.isFolder
            ? `Delete "${target.title || 'this folder'}" and all its bookmarks? This action cannot be undone.`
            : `Are you sure you want to delete "${target.title || 'this bookmark'}"?`;

        openConfirmModal({
            title,
            desc,
            confirmText: 'Delete',
            isDanger: true,
            onConfirm: () => {
                const removeFunc = target.isFolder ? chrome.bookmarks.removeTree : chrome.bookmarks.remove;
                removeFunc(target.id, () => {
                    if (chrome.runtime.lastError) {
                        showToast(`Failed: ${chrome.runtime.lastError.message}`, 'error');
                        return;
                    }
                    showToast(`Deleted "${target.title || 'item'}"`);
                    if (isSearching) {
                        fetchAndRenderSearch(searchInput.value.trim());
                    } else {
                        fetchAndRenderFolder(currentFolderId);
                    }
                });
            }
        });
    }

    function deleteTarget(target) {
        if (!target || !target.id) return;
        if (target.isFolder) {
            openDeleteModal(target);
            return;
        }
        // Single bookmark: delete immediately and offer 5s Undo toast
        chrome.bookmarks.get(target.id, (nodes) => {
            const snapshot = (!chrome.runtime.lastError && nodes && nodes[0]) ? nodes[0] : null;
            chrome.bookmarks.remove(target.id, () => {
                if (chrome.runtime.lastError) {
                    showToast(`Failed: ${chrome.runtime.lastError.message}`, 'error');
                    return;
                }
                if (isSearching) {
                    fetchAndRenderSearch(searchInput.value.trim());
                } else {
                    fetchAndRenderFolder(currentFolderId);
                }

                const label = (snapshot && snapshot.title) || target.title || 'bookmark';
                if (snapshot && snapshot.url && snapshot.parentId) {
                    showToast(`Deleted "${label}"`, 'success', {
                        actionText: 'Undo',
                        duration: 5000,
                        onAction: () => {
                            chrome.bookmarks.create({
                                parentId: snapshot.parentId,
                                index: snapshot.index,
                                title: snapshot.title,
                                url: snapshot.url
                            }, () => {
                                if (chrome.runtime.lastError) {
                                    showToast(`Undo failed: ${chrome.runtime.lastError.message}`, 'error');
                                    return;
                                }
                                showToast('Restored bookmark');
                                if (isSearching) {
                                    fetchAndRenderSearch(searchInput.value.trim());
                                } else {
                                    fetchAndRenderFolder(currentFolderId);
                                }
                            });
                        }
                    });
                } else {
                    showToast(`Deleted "${label}"`);
                }
            });
        });
    }

    function closeDeleteModal() {
        deleteModal.style.display = 'none';
        pendingConfirmAction = null;
        restoreFocusAfterModal();
    }

    deleteModalConfirm.addEventListener('click', () => {
        const action = pendingConfirmAction;
        closeDeleteModal();
        if (action) action();
    });

    deleteModalCancel.addEventListener('click', closeDeleteModal);
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });

    // Modal Handlers: New Folder
    function openNewFolderModal(parentId, parentName) {
        lastFocusedElement = document.activeElement;
        setBackgroundInert(true);
        newFolderParentId = (parentId === '0' || !parentId) ? '1' : parentId;
        newFolderParentName = parentName || (newFolderParentId === '1' ? 'Bookmarks bar' : currentFolderName);
        newFolderLocation.textContent = `In "${newFolderParentName}"`;
        newFolderInput.value = 'New Folder';
        newFolderModal.style.display = 'flex';
        setTimeout(() => {
            newFolderInput.focus();
            newFolderInput.select();
        }, 50);
    }

    function closeNewFolderModal() {
        newFolderModal.style.display = 'none';
        newFolderParentId = null;
        newFolderInput.value = '';
        restoreFocusAfterModal();
    }

    newFolderConfirm.addEventListener('click', () => {
        const name = newFolderInput.value.trim();
        if (!name) {
            showToast('Please enter a folder name', 'error');
            newFolderInput.focus();
            return;
        }
        const parentId = newFolderParentId || currentFolderId || '1';
        chrome.bookmarks.create({
            parentId: parentId,
            title: name
        }, (created) => {
            if (chrome.runtime.lastError) {
                showToast(`Failed: ${chrome.runtime.lastError.message}`, 'error');
                return;
            }
            closeNewFolderModal();
            showToast(`Created folder "${name}"`);
            if (isSearching) {
                searchInput.value = '';
                isSearching = false;
            }
            fetchAndRenderFolder(currentFolderId);
        });
    });

    newFolderCancel.addEventListener('click', closeNewFolderModal);
    newFolderModal.addEventListener('click', (e) => {
        if (e.target === newFolderModal) closeNewFolderModal();
    });
    newFolderInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            newFolderConfirm.click();
        }
    });

    // Header New Folder button
    if (newFolderBtn) {
        newFolderBtn.addEventListener('click', () => {
            openNewFolderModal(currentFolderId, currentFolderName);
        });
    }

    // Context menu action: New Subfolder (for folders)
    menuNewFolder.addEventListener('click', () => {
        if (contextTarget && contextTarget.id && contextTarget.isFolder) {
            openNewFolderModal(contextTarget.id, contextTarget.title);
        }
        contextMenu.style.display = 'none';
    });

    // Context menu action: Delete
    menuDelete.addEventListener('click', () => {
        if (contextTarget && contextTarget.id) {
            deleteTarget(contextTarget);
        }
        contextMenu.style.display = 'none';
    });

    function openAllInFolder(folderId, folderTitle) {
        chrome.bookmarks.getChildren(folderId, (children) => {
            const links = (children || []).filter(c => c.url);
            if (links.length === 0) {
                showToast('Folder has no bookmarks', 'error');
                return;
            }
            const safeLinks = links.filter(c => isSafeUrl(c.url));
            if (safeLinks.length === 0) {
                showToast('Blocked: no safe URLs in folder', 'error');
                return;
            }
            const runOpen = () => {
                safeLinks.forEach(child => {
                    chrome.tabs.create({ url: child.url, active: false });
                });
                const skipped = links.length - safeLinks.length;
                showToast(skipped > 0
                    ? `Opened ${safeLinks.length} tabs (${skipped} unsafe skipped)`
                    : `Opened ${safeLinks.length} tabs`);
            };

            if (safeLinks.length >= 10) {
                openConfirmModal({
                    title: `Open ${safeLinks.length} Tabs?`,
                    desc: `Open all ${safeLinks.length} bookmarks in "${folderTitle || 'this folder'}" in new tabs?`,
                    confirmText: 'Open All',
                    isDanger: false,
                    onConfirm: runOpen
                });
                return;
            }
            runOpen();
        });
    }

    // Context menu action: Open All in New Tabs (folders only)
    menuOpenAll.addEventListener('click', () => {
        if (contextTarget && contextTarget.id && contextTarget.isFolder) {
            openAllInFolder(contextTarget.id, contextTarget.title);
        }
        contextMenu.style.display = 'none';
    });

    // Context menu action: Rename
    menuRename.addEventListener('click', () => {
        if (contextTarget && contextTarget.id && contextTarget.liElement) {
            const li = contextTarget.liElement;
            const anchor = li.querySelector('a');
            if (!anchor) return;
            const hideTarget = li.querySelector('.bookmark-info') || anchor;

            const oldName = anchor.textContent;
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'rename-input';
            input.value = oldName;

            hideTarget.style.display = 'none';
            li.appendChild(input);
            input.focus();
            input.select();

            let committed = false;
            const commitRename = () => {
                if (committed) return;
                committed = true;
                const newName = input.value.trim();
                if (newName && newName !== oldName) {
                    chrome.bookmarks.update(contextTarget.id, { title: newName }, () => {
                        anchor.textContent = newName;
                        anchor.title = newName;
                        showToast(`Renamed to "${newName}"`);
                    });
                }
                input.remove();
                hideTarget.style.display = '';
            };

            input.addEventListener('blur', commitRename);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    commitRename();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    input.value = oldName;
                    commitRename();
                }
            });
        }
        contextMenu.style.display = 'none';
    });

    // Bookmark current tab into current folder
    addBookmarkBtn.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (!tabs || !tabs[0] || !tabs[0].url) return;
            const tab = tabs[0];
            if (!isSafeUrl(tab.url)) {
                showToast('Cannot bookmark this URL', 'error');
                return;
            }
            const targetFolderId = (currentFolderId === '0' || !currentFolderId) ? '1' : currentFolderId;
            const folderLabel = currentFolderId === '0' ? 'Bookmarks bar' : currentFolderName;

            chrome.bookmarks.search({ url: tab.url }, (existing) => {
                if (!chrome.runtime.lastError && existing && existing.length > 0) {
                    const match = existing.find(b => b.parentId === targetFolderId) || existing[0];
                    chrome.bookmarks.get(match.parentId, (parents) => {
                        const savedIn = (parents && parents[0] && parents[0].title) || 'Bookmarks';
                        showToast(`Already saved in "${savedIn}"`);
                    });
                    return;
                }

                chrome.bookmarks.create({
                    parentId: targetFolderId,
                    title: tab.title || 'New Bookmark',
                    url: tab.url
                }, (created) => {
                    if (chrome.runtime.lastError) {
                        showToast(`Failed: ${chrome.runtime.lastError.message}`, 'error');
                        return;
                    }
                    showToast(`Saved to "${folderLabel}"`);
                    if (!isSearching) {
                        fetchAndRenderFolder(currentFolderId);
                    }
                });
            });
        });
    });

    // Breadcrumb navigation
    function updateBreadcrumb() {
        if (isSearching || (folderStack.length === 0 && currentFolderId === pinnedFolderId)) {
            breadcrumbDiv.style.display = 'none';
            return;
        }

        breadcrumbDiv.style.display = 'flex';
        breadcrumbDiv.innerHTML = '';

        if (folderStack.length === 0) {
            const crumb = document.createElement('span');
            crumb.className = 'breadcrumb-crumb current';
            crumb.textContent = currentFolderName;
            breadcrumbDiv.appendChild(crumb);
            return;
        }

        folderStack.forEach((folder, index) => {
            const crumb = document.createElement('span');
            crumb.className = 'breadcrumb-crumb';
            crumb.textContent = folder.title;
            crumb.title = `Go to ${folder.title}`;
            crumb.addEventListener('click', () => {
                folderStack = folderStack.slice(0, index);
                currentFolderId = folder.id;
                currentFolderName = folder.title;
                fetchAndRenderFolder(currentFolderId);
            });
            breadcrumbDiv.appendChild(crumb);

            const sep = document.createElement('span');
            sep.className = 'breadcrumb-sep';
            sep.textContent = '>';
            breadcrumbDiv.appendChild(sep);
        });

        const currentCrumb = document.createElement('span');
        currentCrumb.className = 'breadcrumb-crumb current';
        currentCrumb.textContent = currentFolderName;
        breadcrumbDiv.appendChild(currentCrumb);
    }

    // Fetch and render folder contents
    function fetchAndRenderFolder(folderId) {
        chrome.bookmarks.getChildren(folderId, (results) => {
            renderList(results, folderId !== '0');
            updateBreadcrumb();
            updatePinIcon();
            updateAddButton();
        });
    }

    function collectFolderTitles(nodes, map) {
        (nodes || []).forEach(node => {
            if (!node.url && node.id) {
                if (node.title) map[node.id] = node.title;
                if (node.children) collectFolderTitles(node.children, map);
            }
        });
    }

    function getSearchMeta(bookmark, folderMap) {
        const parentTitle = (folderMap && bookmark.parentId && folderMap[bookmark.parentId]) || '';
        if (!bookmark.url) {
            return ['Folder', parentTitle].filter(Boolean).join(' · ');
        }
        let host = '';
        try {
            host = new URL(bookmark.url).hostname.replace(/^www\./, '');
        } catch {}
        return [host, parentTitle].filter(Boolean).join(' · ');
    }

    // Fetch and render search results
    function fetchAndRenderSearch(query) {
        chrome.bookmarks.search(query, (results) => {
            if (results.length > 0 && chrome.bookmarks.getTree) {
                chrome.bookmarks.getTree((tree) => {
                    const folderMap = {};
                    collectFolderTitles(tree, folderMap);
                    renderList(results, false, query, folderMap);
                    updateBreadcrumb();
                });
                return;
            }
            renderList(results, false, query);
            updateBreadcrumb();
        });
    }

    // Render list
    function renderList(bookmarks, showBack = false, searchQuery = '', folderMap = {}) {
        bookmarkList.innerHTML = '';
        currentIndex = -1;

        const fragment = document.createDocumentFragment();
        let addedCount = 0;

        // Add "Back" button
        if (showBack && !isSearching) {
            const li = document.createElement('li');
            li.className = 'back-btn';
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', 'false');
            const backIcon = document.createElement('span');
            backIcon.className = 'bookmark-icon';
            backIcon.style.cssText = 'display:flex;align-items:center;justify-content:center';
            backIcon.appendChild(createSVGIcon(CHEVRON_LEFT_PATH, 12));
            const backLabel = document.createElement('a');
            backLabel.style.cssText = 'font-weight:600;color:var(--text-color)';
            backLabel.textContent = 'Back';
            li.appendChild(backIcon);
            li.appendChild(backLabel);
            
            li.addEventListener('click', () => {
                if (folderStack.length > 0) {
                    const parentNode = folderStack.pop();
                    currentFolderId = parentNode.id;
                    currentFolderName = parentNode.title;
                    fetchAndRenderFolder(currentFolderId);
                } else {
                    chrome.bookmarks.get(currentFolderId, (nodes) => {
                        if (nodes && nodes[0] && nodes[0].parentId) {
                            const parentId = nodes[0].parentId;
                            chrome.bookmarks.get(parentId, (parentNodes) => {
                                currentFolderId = parentId;
                                currentFolderName = parentNodes[0].title || 'Bookmarks';
                                fetchAndRenderFolder(currentFolderId);
                            });
                        } else {
                            currentFolderId = '0';
                            currentFolderName = 'Root';
                            fetchAndRenderFolder('0');
                        }
                    });
                }
            });
            fragment.appendChild(li);
            addedCount++;
        }

        bookmarks.forEach((bookmark, bIndex) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', 'false');

            // Drag & Drop attributes (only in folder view, not search)
            if (!isSearching) {
                li.draggable = true;
                li.dataset.bookmarkId = bookmark.id;
                li.dataset.bookmarkIndex = bIndex;
                setupDragEvents(li, bookmark);
            }
            
            const displayName = bookmark.title || (bookmark.url ? bookmark.url : "Unnamed Folder");
            a.title = displayName;
            a.textContent = displayName;

            let iconEl;

            if (bookmark.url) {
                iconEl = document.createElement('img');
                iconEl.className = 'bookmark-icon';
                iconEl.src = `chrome-extension://${chrome.runtime.id}/_favicon/?pageUrl=${encodeURIComponent(bookmark.url)}&size=16`;
                iconEl.alt = 'link';
                a.href = bookmark.url;

                iconEl.onerror = () => {
                    const fallback = document.createElement('span');
                    fallback.className = 'bookmark-icon bookmark-icon-fallback';
                    fallback.textContent = (bookmark.title || 'L').charAt(0).toUpperCase();
                    if (iconEl.parentNode) iconEl.replaceWith(fallback);
                };

                li.addEventListener('click', (e) => {
                    openBookmark(bookmark.url, e.ctrlKey || e.metaKey);
                });

                // Middle-click to open in background
                li.addEventListener('mousedown', (e) => {
                    if (e.button === 1) {
                        e.preventDefault();
                        openBookmark(bookmark.url, true);
                    }
                });
            } else {
                // Monochrome Black & White folder icon
                iconEl = document.createElement('span');
                iconEl.className = 'bookmark-icon';
                iconEl.style.display = 'flex';
                iconEl.style.alignItems = 'center';
                iconEl.style.justifyContent = 'center';
                iconEl.appendChild(createSVGIcon(FOLDER_PATH, 16));
                li.classList.add('folder-item');
                a.style.fontWeight = "600";

                li.addEventListener('click', () => {
                    if (!isSearching) {
                        folderStack.push({ id: currentFolderId, title: currentFolderName });
                    }
                    currentFolderId = bookmark.id;
                    currentFolderName = displayName;
                    isSearching = false; 
                    searchInput.value = ''; 
                    fetchAndRenderFolder(currentFolderId);
                });

                // Middle-click folder to open all bookmarks inside
                li.addEventListener('mousedown', (e) => {
                    if (e.button === 1) {
                        e.preventDefault();
                        openAllInFolder(bookmark.id, displayName);
                    }
                });
            }

            li.appendChild(iconEl);
            const metaText = isSearching ? getSearchMeta(bookmark, folderMap) : '';
            if (metaText) {
                const infoDiv = document.createElement('div');
                infoDiv.className = 'bookmark-info';
                infoDiv.appendChild(a);
                const meta = document.createElement('span');
                meta.className = 'bookmark-meta';
                meta.textContent = metaText;
                infoDiv.appendChild(meta);
                li.appendChild(infoDiv);
            } else {
                li.appendChild(a);
            }

            // Right-click context menu
            li.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                contextTarget = { id: bookmark.id, url: bookmark.url, isFolder: !bookmark.url, liElement: li, title: displayName };
                
                menuOpenNewTab.style.display = bookmark.url ? 'block' : 'none';
                menuOpenAll.style.display = !bookmark.url ? 'block' : 'none';
                menuNewFolder.style.display = !bookmark.url ? 'block' : 'none';
                menuRename.style.display = 'block';
                menuDelete.style.display = 'block';
                
                let x = e.pageX;
                let y = e.pageY;
                
                contextMenu.style.display = 'block';
                if (x + contextMenu.offsetWidth > document.body.offsetWidth) {
                    x -= contextMenu.offsetWidth;
                }
                if (y + contextMenu.offsetHeight > document.body.offsetHeight) {
                    y -= contextMenu.offsetHeight;
                }
                
                contextMenu.style.left = `${x}px`;
                contextMenu.style.top = `${y}px`;
            });

            fragment.appendChild(li);
            addedCount++;
        });

        if (addedCount > 0) {
            bookmarkList.appendChild(fragment);
            if (isSearching) {
                currentIndex = 0;
                updateSelection(bookmarkList.querySelectorAll('li'));
            }
        } else {
            const emptyLi = document.createElement('li');
            emptyLi.className = 'empty-state';
            if (isSearching) {
                emptyLi.textContent = `No results for '${searchQuery}'.`;
                const hint = document.createElement('small');
                hint.style.cssText = 'margin-top:4px;display:block;opacity:0.7';
                hint.textContent = 'Press ESC to cancel.';
                emptyLi.appendChild(document.createElement('br'));
                emptyLi.appendChild(hint);
            } else {
                emptyLi.textContent = 'This folder is empty.';
            }
            bookmarkList.appendChild(emptyLi);
        }
    }

    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const query = e.target.value.trim();
            if (query) {
                isSearching = true;
                fetchAndRenderSearch(query);
            } else {
                isSearching = false;
                fetchAndRenderFolder(currentFolderId);
            }
        }, 150);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (deleteModal.style.display !== 'none') {
                closeDeleteModal();
                return;
            }
            if (newFolderModal.style.display !== 'none') {
                closeNewFolderModal();
                return;
            }
            if (contextMenu.style.display === 'block') {
                contextMenu.style.display = 'none';
                return;
            }
            if (searchInput.value !== '') {
                e.preventDefault();
                searchInput.value = '';
                isSearching = false;
                fetchAndRenderFolder(currentFolderId);
                return;
            }
        }

        // If a modal or inline input (other than search) is active, don't hijack navigation keys
        if (deleteModal.style.display !== 'none' || newFolderModal.style.display !== 'none') return;
        if (e.target && e.target.tagName === 'INPUT' && e.target !== searchInput) return;

        // Shortcut: Alt+N or Ctrl+Shift+N to create new folder
        if ((e.altKey && e.key.toLowerCase() === 'n') || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'n')) {
            e.preventDefault();
            openNewFolderModal(currentFolderId, currentFolderName);
            return;
        }

        const items = bookmarkList.querySelectorAll('li');
        if (items.length === 0 || items[0].classList.contains('empty-state')) return;

        // Shortcut: Delete or Backspace key to delete selected bookmark/folder
        const isInputFocused = document.activeElement === searchInput || (document.activeElement && document.activeElement.tagName === 'INPUT');
        if ((e.key === 'Delete' || e.key === 'Backspace') && !isInputFocused) {
            if (currentIndex >= 0 && currentIndex < items.length) {
                const selectedLi = items[currentIndex];
                if (selectedLi && !selectedLi.classList.contains('back-btn')) {
                    const bookmarkId = selectedLi.dataset.bookmarkId;
                    if (bookmarkId) {
                        e.preventDefault();
                        const anchor = selectedLi.querySelector('a');
                        const title = anchor ? anchor.textContent : 'item';
                        const isFolder = selectedLi.classList.contains('folder-item');
                        deleteTarget({ id: bookmarkId, title, isFolder });
                        return;
                    }
                }
            }
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            currentIndex = (currentIndex + 1) % items.length;
            updateSelection(items);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            currentIndex = (currentIndex - 1 + items.length) % items.length;
            updateSelection(items);
        } else if (e.key === 'Enter') {
            if (currentIndex >= 0 && currentIndex < items.length) {
                e.preventDefault();
                items[currentIndex].dispatchEvent(new MouseEvent('click', {
                    bubbles: true,
                    cancelable: true,
                    ctrlKey: e.ctrlKey,
                    metaKey: e.metaKey
                }));
            }
        } else if (e.key === 'ArrowLeft' && !isSearching) {
            e.preventDefault();
            const backBtn = bookmarkList.querySelector('.back-btn');
            if (backBtn) backBtn.click();
        }
    });

    function updateSelection(items) {
        items.forEach((item, index) => {
            const isSelected = index === currentIndex;
            item.classList.toggle('selected', isSelected);
            item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            if (isSelected) {
                item.scrollIntoView({ block: 'nearest' });
            }
        });
    }

    // ====== Drag & Drop ======

    function createDropIndicator() {
        if (!dropIndicator) {
            dropIndicator = document.createElement('div');
            dropIndicator.className = 'drop-indicator';
        }
        return dropIndicator;
    }

    function clearFolderDropHighlight() {
        bookmarkList.querySelectorAll('li.drop-into-folder').forEach(el => {
            el.classList.remove('drop-into-folder');
        });
    }

    function isFolderDropZone(li, clientY, bookmark) {
        if (bookmark.url || draggedBookmarkId === bookmark.id) return false;
        const rect = li.getBoundingClientRect();
        return clientY >= rect.top + rect.height * 0.25 && clientY <= rect.top + rect.height * 0.75;
    }

    function setupDragEvents(li, bookmark) {
        li.addEventListener('dragstart', (e) => {
            draggedItem = li;
            draggedBookmarkId = bookmark.id;
            li.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', bookmark.id);
        });

        li.addEventListener('dragend', () => {
            if (draggedItem) {
                draggedItem.classList.remove('dragging');
            }
            draggedItem = null;
            draggedBookmarkId = null;
            clearFolderDropHighlight();
            removeDropIndicator();
        });

        li.addEventListener('dragleave', (e) => {
            if (!li.contains || !li.contains(e.relatedTarget)) {
                li.classList.remove('drop-into-folder');
            }
        });

        li.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (!draggedItem || draggedItem === li) return;

            if (isFolderDropZone(li, e.clientY, bookmark)) {
                removeDropIndicator();
                clearFolderDropHighlight();
                li.classList.add('drop-into-folder');
                return;
            }

            clearFolderDropHighlight();
            const rect = li.getBoundingClientRect();
            const midY = rect.top + rect.height / 2;
            const indicator = createDropIndicator();

            if (e.clientY < midY) {
                // Drop above this item
                li.parentNode.insertBefore(indicator, li);
            } else {
                // Drop below this item
                li.parentNode.insertBefore(indicator, li.nextSibling);
            }
        });

        li.addEventListener('drop', (e) => {
            e.preventDefault();
            if (!draggedItem || draggedItem === li) return;

            const dropIntoFolder = isFolderDropZone(li, e.clientY, bookmark);
            clearFolderDropHighlight();
            removeDropIndicator();

            if (dropIntoFolder) {
                chrome.bookmarks.move(draggedBookmarkId, { parentId: bookmark.id }, () => {
                    if (chrome.runtime.lastError) {
                        showToast('Move failed', 'error');
                        return;
                    }
                    showToast(`Moved to "${bookmark.title || 'folder'}"`);
                    fetchAndRenderFolder(currentFolderId);
                });
                return;
            }

            const rect = li.getBoundingClientRect();
            const midY = rect.top + rect.height / 2;
            const dropAbove = e.clientY < midY;

            // Calculate the target index
            const allItems = [...bookmarkList.querySelectorAll('li[data-bookmark-id]')];
            const targetIdx = allItems.indexOf(li);
            let newIndex = dropAbove ? targetIdx : targetIdx + 1;

            // Adjust if dragging from above the target
            const dragIdx = allItems.indexOf(draggedItem);
            if (dragIdx < newIndex) {
                newIndex--;
            }

            // Move in Chrome bookmarks API
            chrome.bookmarks.move(draggedBookmarkId, {
                parentId: currentFolderId,
                index: newIndex
            }, () => {
                if (chrome.runtime.lastError) {
                    showToast('Move failed', 'error');
                    return;
                }
                fetchAndRenderFolder(currentFolderId);
            });
        });
    }

    function removeDropIndicator() {
        if (dropIndicator && dropIndicator.parentNode) {
            dropIndicator.parentNode.removeChild(dropIndicator);
        }
    }

    // Prevent default dragover on the list container
    bookmarkList.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
});
