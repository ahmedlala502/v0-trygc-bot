"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  PanelLeftClose,
  PanelLeftOpen,
  SearchIcon,
  Plus,
  Star,
  Clock,
  FolderIcon,
  FileText,
  Settings,
  Asterisk,
} from "lucide-react"
import SidebarSection from "./SidebarSection"
import ConversationRow from "./ConversationRow"
import FolderRow from "./FolderRow"
import TemplateRow from "./TemplateRow"
import ThemeToggle from "./ThemeToggle"
import CreateFolderModal from "./CreateFolderModal"
import CreateTemplateModal from "./CreateTemplateModal"
import SearchModal from "./SearchModal"
import SettingsPopover from "./SettingsPopover"
import { cls } from "./utils"

const EMPTY_ARRAY = []
const EMPTY_OBJECT = {}

export default function Sidebar({
  open = false,
  onClose = () => {},
  theme,
  setTheme = () => {},
  collapsed,
  setCollapsed = () => {},
  conversations = EMPTY_ARRAY,
  pinned = EMPTY_ARRAY,
  recent = EMPTY_ARRAY,
  folders = EMPTY_ARRAY,
  folderCounts = EMPTY_OBJECT,
  selectedId,
  onSelect = () => {},
  togglePin = () => {},
  query = "",
  setQuery = () => {},
  searchRef,
  createFolder = () => {},
  createNewChat = () => {},
  templates = EMPTY_ARRAY,
  setTemplates = () => {},
  onUseTemplate = () => {},
  sidebarCollapsed = false,
  setSidebarCollapsed = () => {},
  mounted = false,

  // Optional parent callbacks. Add these in the parent if you want folder delete/rename
  // to update persisted state instead of only updating local derived data.
  onUpdateConversations = () => {},
  onDeleteFolder = () => {},
  onRenameFolder = () => {},
}) {
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false)
  const [showCreateTemplateModal, setShowCreateTemplateModal] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [showSearchModal, setShowSearchModal] = useState(false)

  const safeCollapsed = useMemo(
    () => ({
      pinned: false,
      recent: false,
      folders: false,
      templates: false,
      ...(collapsed || {}),
    }),
    [collapsed],
  )

  const safeConversations = Array.isArray(conversations) ? conversations : EMPTY_ARRAY
  const safePinned = Array.isArray(pinned) ? pinned : EMPTY_ARRAY
  const safeRecent = Array.isArray(recent) ? recent : EMPTY_ARRAY
  const safeFolders = Array.isArray(folders) ? folders : EMPTY_ARRAY
  const safeTemplates = Array.isArray(templates) ? templates : EMPTY_ARRAY

  const updateSectionCollapsed = (key) => {
    setCollapsed((state = {}) => ({
      pinned: false,
      recent: false,
      folders: false,
      templates: false,
      ...state,
      [key]: !state?.[key],
    }))
  }

  const handleSearchClick = () => {
    setShowSearchModal(true)
  }

  const handleNewChatClick = () => {
    createNewChat()
    onClose()
  }

  const handleFoldersClick = () => {
    setSidebarCollapsed(false)
    setCollapsed((state = {}) => ({ ...state, folders: false }))
  }

  const getConversationsByFolder = (folderName) => {
    return safeConversations.filter((conversation) => conversation?.folder === folderName)
  }

  const handleCreateFolder = (folderName) => {
    const normalizedName = String(folderName || "").trim()
    if (!normalizedName) return

    createFolder(normalizedName)
    setShowCreateFolderModal(false)
  }

  const handleDeleteFolder = (folderName) => {
    const updatedConversations = safeConversations.map((conversation) =>
      conversation?.folder === folderName ? { ...conversation, folder: null } : conversation,
    )

    onUpdateConversations(updatedConversations)
    onDeleteFolder(folderName)
  }

  const handleRenameFolder = (oldName, newName) => {
    const normalizedName = String(newName || "").trim()
    if (!oldName || !normalizedName || oldName === normalizedName) return

    const updatedConversations = safeConversations.map((conversation) =>
      conversation?.folder === oldName ? { ...conversation, folder: normalizedName } : conversation,
    )

    onUpdateConversations(updatedConversations)
    onRenameFolder(oldName, normalizedName)
  }

  const handleCreateTemplate = (templateData) => {
    const now = new Date().toISOString()

    if (editingTemplate) {
      const updatedTemplates = safeTemplates.map((template) =>
        template.id === editingTemplate.id
          ? {
              ...template,
              ...templateData,
              id: editingTemplate.id,
              updatedAt: now,
            }
          : template,
      )

      setTemplates(updatedTemplates)
      setEditingTemplate(null)
    } else {
      const newTemplate = {
        ...templateData,
        id: crypto?.randomUUID?.() || `${Date.now()}`,
        createdAt: now,
        updatedAt: now,
      }

      setTemplates([...safeTemplates, newTemplate])
    }

    setShowCreateTemplateModal(false)
  }

  const handleEditTemplate = (template) => {
    setEditingTemplate(template)
    setShowCreateTemplateModal(true)
  }

  const handleRenameTemplate = (templateId, newName) => {
    const normalizedName = String(newName || "").trim()
    if (!templateId || !normalizedName) return

    const updatedTemplates = safeTemplates.map((template) =>
      template.id === templateId
        ? { ...template, name: normalizedName, updatedAt: new Date().toISOString() }
        : template,
    )

    setTemplates(updatedTemplates)
  }

  const handleDeleteTemplate = (templateId) => {
    if (!templateId) return
    setTemplates(safeTemplates.filter((template) => template.id !== templateId))
  }

  const handleUseTemplate = (template) => {
    onUseTemplate(template)
    onClose()
  }

  if (sidebarCollapsed) {
    return (
      <>
        <motion.aside
          initial={{ width: 320 }}
          animate={{ width: 64 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="z-50 flex h-full shrink-0 flex-col border-r border-zinc-200/60 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-center border-b border-zinc-200/60 px-3 py-3 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="rounded-xl p-2 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
              aria-label="Open sidebar"
              title="Open sidebar"
            >
              <PanelLeftOpen className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-1 flex-col items-center gap-2 pt-4">
            <button
              type="button"
              onClick={handleNewChatClick}
              className="rounded-xl p-2.5 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
              title="New Chat"
              aria-label="New Chat"
            >
              <Plus className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleSearchClick}
              className="rounded-xl p-2.5 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
              title="Search chats"
              aria-label="Search chats"
            >
              <SearchIcon className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleFoldersClick}
              className="rounded-xl p-2.5 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
              title="Folders"
              aria-label="Folders"
            >
              <FolderIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-auto flex flex-col items-center gap-2 pb-4">
            <SettingsPopover>
              <button
                type="button"
                className="rounded-xl p-2.5 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
                title="Settings"
                aria-label="Settings"
              >
                <Settings className="h-5 w-5" />
              </button>
            </SettingsPopover>
          </div>
        </motion.aside>

        <SearchModal
          isOpen={showSearchModal}
          onClose={() => setShowSearchModal(false)}
          conversations={safeConversations}
          selectedId={selectedId}
          onSelect={onSelect}
          togglePin={togglePin}
          createNewChat={createNewChat}
        />
      </>
    )
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        key="sidebar"
        initial={false}
        className={cls(
          "z-50 flex h-full w-80 shrink-0 flex-col border-r border-zinc-200/60 bg-white shadow-xl transition-transform duration-300 ease-out dark:border-zinc-800 dark:bg-zinc-900 md:shadow-none",
          "fixed inset-y-0 left-0 md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="flex items-center gap-2 border-b border-zinc-200/60 px-3 py-3 dark:border-zinc-800">
          <div className="flex min-w-0 items-center gap-2">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-sm dark:from-zinc-200 dark:to-zinc-300 dark:text-zinc-900">
              <Asterisk className="h-4 w-4" />
            </div>
            <div className="truncate text-sm font-semibold tracking-tight">AI Assistant</div>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="hidden rounded-xl p-2 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800 md:block"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800 md:hidden"
              aria-label="Close sidebar"
              title="Close sidebar"
            >
              <PanelLeftClose className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="px-3 pt-3">
          <label htmlFor="search" className="sr-only">
            Search conversations
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="search"
              ref={searchRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search…"
              onClick={() => setShowSearchModal(true)}
              onFocus={() => setShowSearchModal(true)}
              className="w-full rounded-full border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm outline-none ring-0 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-950/50"
            />
          </div>
        </div>

        <div className="px-3 pt-3">
          <button
            type="button"
            onClick={handleNewChatClick}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-white dark:text-zinc-900"
            title="New Chat"
          >
            <Plus className="h-4 w-4" /> Start New Chat
          </button>
        </div>

        <nav className="mt-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 pb-4">
          <SidebarSection
            icon={<Star className="h-4 w-4" />}
            title="PINNED CHATS"
            collapsed={safeCollapsed.pinned}
            onToggle={() => updateSectionCollapsed("pinned")}
          >
            {safePinned.length === 0 ? (
              <div className="select-none rounded-lg border border-dashed border-zinc-200 px-3 py-3 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                Pin important threads for quick access.
              </div>
            ) : (
              safePinned.map((conversation) => (
                <ConversationRow
                  key={conversation.id}
                  data={conversation}
                  active={conversation.id === selectedId}
                  onSelect={() => onSelect(conversation.id)}
                  onTogglePin={() => togglePin(conversation.id)}
                />
              ))
            )}
          </SidebarSection>

          <SidebarSection
            icon={<Clock className="h-4 w-4" />}
            title="RECENT"
            collapsed={safeCollapsed.recent}
            onToggle={() => updateSectionCollapsed("recent")}
          >
            {safeRecent.length === 0 ? (
              <div className="select-none rounded-lg border border-dashed border-zinc-200 px-3 py-3 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                No conversations yet. Start a new one!
              </div>
            ) : (
              safeRecent.map((conversation) => (
                <ConversationRow
                  key={conversation.id}
                  data={conversation}
                  active={conversation.id === selectedId}
                  onSelect={() => onSelect(conversation.id)}
                  onTogglePin={() => togglePin(conversation.id)}
                  showMeta
                />
              ))
            )}
          </SidebarSection>

          <SidebarSection
            icon={<FolderIcon className="h-4 w-4" />}
            title="FOLDERS"
            collapsed={safeCollapsed.folders}
            onToggle={() => updateSectionCollapsed("folders")}
          >
            <div className="-mx-1">
              <button
                type="button"
                onClick={() => setShowCreateFolderModal(true)}
                className="mb-2 inline-flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Plus className="h-4 w-4" /> Create folder
              </button>

              {safeFolders.length === 0 ? (
                <div className="select-none rounded-lg border border-dashed border-zinc-200 px-3 py-3 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  No folders yet. Create one to organize your chats.
                </div>
              ) : (
                safeFolders.map((folder) => (
                  <FolderRow
                    key={folder.id || folder.name}
                    name={folder.name}
                    count={folderCounts?.[folder.name] || 0}
                    conversations={getConversationsByFolder(folder.name)}
                    selectedId={selectedId}
                    onSelect={onSelect}
                    togglePin={togglePin}
                    onDeleteFolder={handleDeleteFolder}
                    onRenameFolder={handleRenameFolder}
                  />
                ))
              )}
            </div>
          </SidebarSection>

          <SidebarSection
            icon={<FileText className="h-4 w-4" />}
            title="TEMPLATES"
            collapsed={safeCollapsed.templates}
            onToggle={() => updateSectionCollapsed("templates")}
          >
            <div className="-mx-1">
              <button
                type="button"
                onClick={() => {
                  setEditingTemplate(null)
                  setShowCreateTemplateModal(true)
                }}
                className="mb-2 inline-flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Plus className="h-4 w-4" /> Create template
              </button>

              {safeTemplates.length === 0 ? (
                <div className="select-none rounded-lg border border-dashed border-zinc-200 px-3 py-3 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  No templates yet. Create your first prompt template.
                </div>
              ) : (
                safeTemplates.map((template) => (
                  <TemplateRow
                    key={template.id}
                    template={template}
                    onUseTemplate={handleUseTemplate}
                    onEditTemplate={handleEditTemplate}
                    onRenameTemplate={handleRenameTemplate}
                    onDeleteTemplate={handleDeleteTemplate}
                  />
                ))
              )}
            </div>
          </SidebarSection>
        </nav>

        <div className="mt-auto border-t border-zinc-200/60 px-3 py-3 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <SettingsPopover>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
              >
                <Settings className="h-4 w-4" /> Settings
              </button>
            </SettingsPopover>
            <div className="ml-auto">{mounted && <ThemeToggle theme={theme} setTheme={setTheme} />}</div>
          </div>

          <div className="mt-2 flex items-center gap-2 rounded-xl bg-zinc-50 p-2 dark:bg-zinc-800/60">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-zinc-900">
              JD
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">John Doe</div>
              <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">Pro workspace</div>
            </div>
          </div>
        </div>
      </motion.aside>

      <CreateFolderModal
        isOpen={showCreateFolderModal}
        onClose={() => setShowCreateFolderModal(false)}
        onCreateFolder={handleCreateFolder}
      />

      <CreateTemplateModal
        isOpen={showCreateTemplateModal}
        onClose={() => {
          setShowCreateTemplateModal(false)
          setEditingTemplate(null)
        }}
        onCreateTemplate={handleCreateTemplate}
        editingTemplate={editingTemplate}
      />

      <SearchModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        conversations={safeConversations}
        selectedId={selectedId}
        onSelect={onSelect}
        togglePin={togglePin}
        createNewChat={createNewChat}
      />
    </>
  )
}
