import React, { useState, FC, useEffect, useRef } from 'react';
// --- Simulated MUI & Icon Components for this environment ---
const Box: FC<any> = ({ component = 'div', sx, children, ...props }) => React.createElement(component, { style: sx, ...props }, children);
const Grid: FC<any> = ({ container, item, xs, sx, children, ...props }) => <div style={{ display: container ? 'flex' : 'block', width: '100%', flex: item && xs ? `0 0 ${(xs / 12) * 100}%` : '1', ...sx }} {...props}>{children}</div>;
const Paper: FC<any> = ({ sx, children, ...props }) => <div style={{ boxShadow: '0 8px 32px 0 rgba( 31, 38, 135, 0.37 )', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid rgba( 255, 255, 255, 0.18 )', ...sx }} {...props}>{children}</div>;
const Container: FC<any> = ({ sx, children, ...props }) => <div style={{ width: '100%', maxWidth: '960px', margin: '0 auto', ...sx }} {...props}>{children}</div>;
const Typography: FC<any> = ({ variant = 'body1', component, sx, children, ...props }) => {
    const styles = {
        h3: { fontSize: '2.5rem', fontWeight: 700, margin: 0, letterSpacing: '-0.025em' },
        h4: { fontSize: '1.75rem', fontWeight: 'bold', margin: '0 0 0.5rem 0' },
        h6: { fontSize: '1.25rem', fontWeight: 600, margin: 0 },
        body1: { fontSize: '1rem' },
        body2: { fontSize: '0.875rem' },
        caption: { fontSize: '0.8rem', color: '#6b7280' }
    };
    const tag = component || (variant.startsWith('h') ? variant : 'p');
    return React.createElement(tag, { style: { ...styles[variant], ...sx }, ...props }, children);
};
const Button: FC<any> = ({ sx, children, disabled, ...props }) => <button style={{...sx, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1, transition: 'all 0.3s ease'}} disabled={disabled} {...props}>{children}</button>;
const Dialog: FC<any> = ({ open, children }) => open ? <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}><Paper sx={{width: '100%', maxWidth: '800px', height: '70vh', maxHeight: '600px', borderRadius: '12px', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>{children}</Paper></div> : null;
const DialogTitle: FC<any> = ({ sx, children }) => <div style={{ padding: '8px 14px', borderBottom: '1px solid #e5e7eb', ...sx }} >{children}</div>;
const DialogContent: FC<any> = ({ sx, children }) => <div style={{ flexGrow: 1, overflow: 'hidden', ...sx }} >{children}</div>;
const DialogActions: FC<any> = ({ sx, children }) => <div style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb', ...sx }} >{children}</div>;
const List: FC<any> = ({ sx, children }) => <ul style={{ listStyle: 'none', padding: 0, margin: 0, ...sx }} >{children}</ul>;
const ListItem: FC<any> = ({ sx, children }) => <li style={sx}>{children}</li>;
const ListItemButton: FC<any> = ({ sx, children, ...props }) => <div role="button" tabIndex={0} style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '8px 12px', borderRadius: '6px', margin: '2px 0', ...sx }} {...props}>{children}</div>;
const ListItemIcon: FC<any> = ({ sx, children }) => <div style={{ minWidth: 'auto', marginRight: '12px', display: 'flex', alignItems: 'center', ...sx }} >{children}</div>;
const ListItemText: FC<any> = ({ primary, sx }) => <span style={{fontSize: '0.875rem', fontWeight: 500, ...sx}} >{primary}</span>;
const FolderIcon = ({size = 20}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.22A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"></path></svg>;
const FileIcon = ({size = 20}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>;
const ChevronRightIcon: FC<{ isExpanded?: boolean }> = ({ isExpanded }) => <svg focusable="false" aria-hidden="true" viewBox="0 0 24 24" style={{width: 20, height: 20, fill: '#6b7280', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)'}}><path d="m9 18 6-6-6-6"></path></svg>;
const ListViewIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>;
const GridViewIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;

// --- DATA STRUCTURES AND STATIC DATA ---
export interface FileNode { id: string; name: string; type: 'file' | 'folder'; path: string; children?: FileNode[]; }
const fileSystemData: FileNode[] = [ { id: '1', name: 'Documents', type: 'folder', path: '/Documents', children: [ { id: '2', name: 'Project Alpha', type: 'folder', path: '/Documents/Project Alpha', children: [ { id: '3', name: 'design-specs.pdf', type: 'file', path: '/Documents/Project Alpha/design-specs.pdf' }, { id: '4', name: 'user-research.docx', type: 'file', path: '/Documents/Project Alpha/user-research.docx' }, ]}, { id: '5', name: 'Financials', type: 'folder', path: '/Documents/Financials', children: [ { id: '6', name: 'q1-report.xlsx', type: 'file', path: '/Documents/Financials/q1-report.xlsx' }, { id: '7', name: 'q2-projections.xlsx', type: 'file', path: '/Documents/Financials/q2-projections.xlsx' }, ]}, { id: '8', name: 'meeting-notes.txt', type: 'file', path: '/Documents/meeting-notes.txt' }, ] }, { id: '9', name: 'Images', type: 'folder', path: '/Images', children: [ { id: '10', name: 'logo.png', type: 'file', path: '/Images/logo.png' }, { id: '11', name: 'background.jpg', type: 'file', path: '/Images/background.jpg' }, { id: '12', name: 'icons', type: 'folder', path: '/Images/icons', children: [ { id: '13', name: 'user-avatar.svg', type: 'file', path: '/Images/icons/user-avatar.svg' }, ]}, ] }, { id: '14', name: 'system', type: 'folder', path: '/system', children: [ { id: '15', name: 'config.json', type: 'file', path: '/system/config.json' } ] }, { id: '16', name: 'readme.md', type: 'file', path: '/readme.md' }, ];
const predefinedFolders: Omit<FileNode, 'type' | 'children'>[] = [ { id: '1', name: 'Documents', path: '/Documents' }, { id: '9', name: 'Images', path: '/Images' }, { id: '14', name: 'System', path: '/system' }, ];

// --- HELPER FUNCTIONS ---
function findNodeByPath(nodes: FileNode[], path: string): FileNode | null {
    if (path === '/') return { id: 'root', name: 'Home', type: 'folder', path: '/', children: nodes };
    for (const node of nodes) {
        if (node.path === path) return node;
        if (node.children) {
            const found = findNodeByPath(node.children, path);
            if (found) return found;
        }
    }
    return null;
}
const filterTree = (nodes: FileNode[], query: string): FileNode[] => {
    if (!query) return nodes;
    return nodes.reduce((acc, node) => {
        if (node.name.toLowerCase().includes(query.toLowerCase())) {
            acc.push({ ...node, children: node.children ? filterTree(node.children, query) : [] });
        } else if (node.children) {
            const filteredChildren = filterTree(node.children, query);
            if (filteredChildren.length > 0) {
                acc.push({ ...node, children: filteredChildren });
            }
        }
        return acc;
    }, [] as FileNode[]);
};

// --- COMPONENT: ContextMenu ---
const ContextMenu: FC<{ x: number; y: number; onClose: () => void }> = ({ x, y, onClose }) => {
    const menuRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    return (
        <Paper ref={menuRef} sx={{ position: 'fixed', top: y, left: x, zIndex: 1400, width: '150px' }}>
            <List>
                {['Open', 'Rename', 'Delete'].map(action => (
                    <ListItem key={action} sx={{p: '0 4px'}}>
                        <ListItemButton onClick={onClose} sx={{fontSize: '0.875rem'}}>{action}</ListItemButton>
                    </ListItem>
                ))}
            </List>
        </Paper>
    );
};

// --- COMPONENT: Breadcrumbs ---
const Breadcrumbs: FC<{ path: string; onNavigate: (path: string) => void }> = ({ path, onNavigate }) => {
    const parts = path.split('/').filter(Boolean);
    return (
        <Box sx={{ display: 'flex',padding:'5px 0px 5px 0px', alignItems: 'center', gap: '4px', fontSize: '0.875rem', color: '#6b7280' }}>
            <span onClick={() => onNavigate('/')} style={{ cursor: 'pointer', paddingLeft: '14px' }}>Home</span>
            {parts.map((part, index) => {
                const currentPath = '/' + parts.slice(0, index + 1).join('/');
                return (
                    <React.Fragment key={currentPath}>
                        <span>/</span>
                        <span onClick={() => onNavigate(currentPath)} style={{ cursor: 'pointer' }}>{part}</span>
                    </React.Fragment>
                );
            })}
        </Box>
    );
};

// --- COMPONENT: GridView ---
const GridView: FC<{ nodes: FileNode[]; selectedNode: FileNode | null; onNodeSelect: (node: FileNode) => void; onNodeDoubleClick: (node: FileNode) => void; onContextMenu: (e: React.MouseEvent, node: FileNode) => void; }> = ({ nodes, selectedNode, onNodeSelect, onNodeDoubleClick, onContextMenu }) => {
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '16px', p: 1 }}>
            {nodes.map(node => (
                <Box
                    key={node.id}
                    onClick={() => onNodeSelect(node)}
                    onDoubleClick={() => onNodeDoubleClick(node)}
                    onContextMenu={(e) => { e.preventDefault(); onContextMenu(e, node); }}
                    sx={{
                        width: '100px',
                        p: 1,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        textAlign: 'center',
                        backgroundColor: selectedNode?.id === node.id ? '#eef2ff' : 'transparent',
                        '&:hover': { backgroundColor: '#f4f4f5' }
                    }}
                >
                    {node.type === 'folder' ? <FolderIcon size={48} /> : <FileIcon size={48} />}
                    <Typography variant="caption" sx={{ display: 'block', mt: 1, wordBreak: 'break-word' }}>{node.name}</Typography>
                </Box>
            ))}
        </Box>
    );
};

// --- COMPONENT: TreeView ---
const TreeView: FC<{ nodes: FileNode[]; selectedNode: FileNode | null; onNodeSelect: (node: FileNode) => void; onContextMenu: (e: React.MouseEvent, node: FileNode) => void; level?: number; }> = ({ nodes, selectedNode, onNodeSelect, onContextMenu, level = 0 }) => {
    const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({ '1': true, '2': true });
    const toggleFolder = (folderId: string) => setExpandedFolders(prev => ({ ...prev, [folderId]: !prev[folderId] }));

    return (
        <Box sx={{position: 'relative'}}>
            {nodes.map(node => {
                const isSelected = selectedNode?.id === node.id;
                return (
                    <div key={node.id} style={{position: 'relative'}}>
                         {level > 0 && <span style={{ position: 'absolute', top: '-10px', left: `${(level - 1) * 20 + 17}px`, height: '24px', borderLeft: '1px solid #e5e7eb' }}></span>}
                        <Box
                            onClick={() => onNodeSelect(node)}
                            onContextMenu={(e) => { e.preventDefault(); onContextMenu(e, node); }}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '2px 8px',
                                paddingLeft: `${level * 20 + 8}px`,
                                borderRadius: '6px',
                                cursor: 'pointer',
                                backgroundColor: isSelected ? '#eef2ff' : 'transparent',
                                color: isSelected ? '#4338ca' : '#374151',
                                fontWeight: isSelected ? 600 : 400,
                                '&:hover': { backgroundColor: isSelected ? '#e0e7ff' : '#f4f4f5' },
                                position: 'relative'
                            }}
                        >
                             {level > 0 && <span style={{ position: 'absolute', left: `${(level - 1) * 20 + 17}px`, top: '13px', width: '12px', borderTop: '1px solid #e5e7eb' }}></span>}
                            <Box sx={{ width: '20px', height: '20px', mr: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={(e) => { e.stopPropagation(); if(node.type === 'folder') toggleFolder(node.id); }}>
                                {node.type === 'folder' && <ChevronRightIcon isExpanded={!!expandedFolders[node.id]} />}
                            </Box>
                            <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                                {node.type === 'folder' ? <FolderIcon /> : <FileIcon />}
                            </Box>
                            <Typography variant="body2" sx={{ flexGrow: 1, userSelect: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {node.name}
                            </Typography>
                        </Box>
                        {node.type === 'folder' && expandedFolders[node.id] && node.children && (
                            <TreeView nodes={node.children} selectedNode={selectedNode} onNodeSelect={onNodeSelect} onContextMenu={onContextMenu} level={level + 1} />
                        )}
                    </div>
                );
            })}
        </Box>
    );
};

// --- COMPONENT: FileBrowserModal ---
export const FileBrowser: FC<{ isOpen: boolean; onClose: () => void; onFileSelect: (file: FileNode) => void; }> = ({ isOpen, onClose, onFileSelect }) => {
    const [selectedNode, setSelectedNode] = useState<FileNode | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('list');
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; node: FileNode } | null>(null);
    const [currentPath, setCurrentPath] = useState('/');
    
    const directoryData = findNodeByPath(fileSystemData, currentPath);
    const nodesToDisplay = directoryData?.children || [];
    const filteredData = filterTree(nodesToDisplay, searchQuery);

    const handleContextMenu = (event, node) => setContextMenu({ x: event.clientX, y: event.clientY, node });
    const handleOk = () => { if (selectedNode && selectedNode.type === 'file') { onFileSelect(selectedNode); } onClose(); };
    const handleNavigate = (node) => {
        if (node.type === 'folder') {
            setCurrentPath(node.path);
            setSelectedNode(null);
        } else {
            setSelectedNode(node);
        }
    };
    
    return (
        <>
            <Dialog open={isOpen} onClose={onClose}>
                <DialogTitle sx={{ background: 'linear-gradient(45deg, #f9fafb 30%, #eef2ff 90%)' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <Box>
                            <Typography variant="h6" component="h2" sx={{ mb: 0.25 }}>File Browser</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <input type="search" placeholder="Search..." onChange={(e) => setSearchQuery(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', width: '200px' }} />
                            <Box sx={{ display: 'flex', gap: '8px', border: '1px solid #d1d5db', borderRadius: '6px', p: '4px' }}>
                                <Button onClick={() => setViewMode('list')} sx={{ p: '4px', backgroundColor: viewMode === 'list' ? '#eef2ff' : 'transparent', border: 'none', borderRadius: '4px' }}><ListViewIcon /></Button>
                                <Button onClick={() => setViewMode('grid')} sx={{ p: '4px', backgroundColor: viewMode === 'grid' ? '#eef2ff' : 'transparent', border: 'none', borderRadius: '4px' }}><GridViewIcon /></Button>
                            </Box>
                        </Box>
                    </Box>
                </DialogTitle>
                <Box sx={{ p: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
                    <Breadcrumbs path={currentPath} onNavigate={setCurrentPath} />
                </Box>
                <DialogContent sx={{ p: 0 }}>
                    <Grid container sx={{ height: '100%' }}>
                        <Grid item xs={3} sx={{ borderRight: '1px solid #e5e7eb', backgroundColor: '#f9fafb', p: 1, overflowY: 'auto' }}>
                            <List>
                                <Typography variant="caption" sx={{ p: '8px 12px', display: 'block', fontWeight: 600, textTransform: 'uppercase',paddingLeft:'14px' }}>Favorites</Typography>
                                {predefinedFolders.map((folder) => (
                                    <ListItem key={folder.id} sx={{p: '0 4px'}}>
                                        <ListItemButton onClick={() => setCurrentPath(folder.path)} sx={{ '&:hover': { backgroundColor: '#f3f4f6' } }}>
                                            <ListItemIcon><FolderIcon /></ListItemIcon>
                                            <ListItemText primary={folder.name} />
                                        </ListItemButton>
                                    </ListItem>
                                ))}
                            </List>
                        </Grid>
                        <Grid item xs={9} sx={{ p: 1, overflowY: 'auto' }}>
                            {viewMode === 'list' ? (
                                <TreeView nodes={filteredData} selectedNode={selectedNode} onNodeSelect={handleNavigate} onContextMenu={handleContextMenu} />
                            ) : (
                                <GridView nodes={filteredData} selectedNode={selectedNode} onNodeSelect={setSelectedNode} onNodeDoubleClick={handleNavigate} onContextMenu={handleContextMenu} />
                            )}
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                     <Box sx={{ flexGrow: 1, textAlign: 'left', color: '#6b7280', fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedNode ? selectedNode.path : 'No item selected'}
                    </Box>
                    <Button onClick={onClose} sx={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #d1d5db', color: '#374151', backgroundColor: '#ffffff', fontWeight: 500, '&:hover': { backgroundColor: '#f9fafb' } }}>Close</Button>
                    <Button onClick={handleOk} disabled={!selectedNode || selectedNode.type !== 'file'} sx={{ padding: '8px 16px', borderRadius: '6px', border: 'none', color: '#ffffff', backgroundColor: '#4f46e5', fontWeight: 500, '&:hover': { backgroundColor: '#4338ca' } }}>OK</Button>
                </DialogActions>
            </Dialog>
            {contextMenu && <ContextMenu x={contextMenu.x} y={contextMenu.y} onClose={() => setContextMenu(null)} />}
        </>
    );
};

// --- COMPONENT: SelectedFileInfo ---
export const SelectedFileInfo: FC<{ file: FileNode | null }> = ({ file }) => {
    if (!file) return null;
    return (
        <Paper sx={{ mt: 4, p: 3, width: '100%', textAlign: 'left', borderRadius: '12px', backdropFilter: 'blur(10px)' }}>
            <Typography variant="h6" sx={{ color: '#4f46e5', mb: 2 }}>File Selected!</Typography>
            <Box sx={{ fontFamily: 'monospace', fontSize: '0.9rem', color: '#374151' }}>
                <p><strong>ID:</strong> {file.id}</p>
                <p><strong>Name:</strong> {file.name}</p>
                <p><strong>Path:</strong> <span style={{backgroundColor: '#eef2ff', padding: '2px 6px', borderRadius: '4px'}}>{file.path}</span></p>
            </Box>
        </Paper>
    );
};