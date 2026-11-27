export const system = {
  'system.quit.confirm': 'Quit',
  'system.quit.cancel': 'Cancel',
  'system.quit.message': 'Quit Ouijit?',
  'system.quit.detail': (p: { count: number }) =>
    `You have ${p.count} active terminal ${p.count === 1 ? 'session' : 'sessions'} that will be terminated.`,

  'system.update.restart': 'Restart',
  'system.update.later': 'Later',
  'system.update.title': 'Update Ready',
  'system.update.versionReady': (p: { version: string }) => `Ouijit ${p.version} is ready to install`,
  'system.update.ready': 'A new version is ready to install',
  'system.update.detail': 'Restart to finish updating.',

  'system.dialog.addProjectFolder.title': 'Add Project Folder',
  'system.dialog.addProjectFolder.button': 'Add Project',
  'system.dialog.sandboxProfile.title': 'Choose a sandbox profile',
  'system.dialog.sandboxProfile.button': 'Use',
  'system.dialog.markdownFile.title': 'Select Markdown File',
  'system.dialog.markdownFile.button': 'Open',

  'system.time.justNow': 'just now',
  'system.time.minutesAgo': (p: { count: number }) => (p.count === 1 ? '1 minute ago' : `${p.count} minutes ago`),
  'system.time.hoursAgo': (p: { count: number }) => (p.count === 1 ? '1 hour ago' : `${p.count} hours ago`),
  'system.time.daysAgo': (p: { count: number }) => (p.count === 1 ? '1 day ago' : `${p.count} days ago`),
  'system.time.weeksAgo': (p: { count: number }) => (p.count === 1 ? '1 week ago' : `${p.count} weeks ago`),
  'system.time.monthsAgo': (p: { count: number }) => (p.count === 1 ? '1 month ago' : `${p.count} months ago`),
  'system.time.yearsAgo': (p: { count: number }) => (p.count === 1 ? '1 year ago' : `${p.count} years ago`),

  'system.age.now': 'now',
  'system.age.minutes': (p: { count: number }) => `${p.count}m`,
  'system.age.hours': (p: { count: number }) => `${p.count}h`,
  'system.age.days': (p: { count: number }) => `${p.count}d`,
  'system.age.weeks': (p: { count: number }) => `${p.count}w`,
  'system.age.months': (p: { count: number }) => `${p.count}mo`,

  'system.notify.ready': 'Ready',
  'system.notify.agentReady': (p: { label: string }) => `${p.label} is ready`,
  'system.notify.readyWithTitle': (p: { title: string }) => `Ready — ${p.title}`,

  'system.sandbox.ready': 'Ready',
  'system.sandbox.notInstalled': 'Not installed',
  'system.sandbox.setLauncher': 'Set a launcher first.',
  'system.sandbox.kernelRequired': (p: { required: string; found: string }) =>
    `Linux kernel ${p.required}+ required (found ${p.found})`,

  'system.branch.required': 'Branch name is required',
  'system.branch.tooLong': 'Branch name must be 100 characters or less',
  'system.branch.reserved': 'HEAD is a reserved name',
  'system.branch.invalid': 'Invalid branch name',
  'system.branch.exists': 'Branch already exists',
  'system.branch.notFound': 'Branch not found',
  'system.branch.namedNotFound': (p: { branch: string }) => `Branch '${p.branch}' not found`,
  'system.branch.namedExists': (p: { branch: string }) => `Branch '${p.branch}' already exists`,

  'system.task.notFound': 'Task not found',
  'system.task.noBranch': 'Task has no branch',

  'system.worktree.recoverFailed': 'Failed to recover worktree',
  'system.worktree.uncommitted': 'Uncommitted changes in worktree. Commit or stash first.',
  'system.worktree.invalidPath': 'Invalid worktree path: cannot extract task number',

  'system.git.remoteAhead': 'Remote has commits this branch does not. Pull or force-push.',
  'system.git.noWriteAccess': 'Push was rejected: no write access to the remote.',
  'system.git.uncommittedWouldOverwriteCommit': 'Uncommitted changes would be overwritten. Commit or stash first.',
  'system.git.uncommittedWouldOverwrite': 'Uncommitted changes would be overwritten',
  'system.git.uncommitted': 'Uncommitted changes. Commit or stash first.',
  'system.git.uncommittedMainRepo': 'Uncommitted changes in main repo. Commit or stash first.',
  'system.git.checkoutFailed': 'Checkout failed',
  'system.git.checkoutBranchFailed': (p: { branch: string }) => `Failed to checkout ${p.branch}`,
  'system.git.createBranchFailed': 'Failed to create branch',
  'system.git.notRepo': 'Not a git repository',
  'system.git.alreadyOnMain': 'Already on main branch',
  'system.git.statusFailed': 'Failed to check git status',
  'system.git.mergeConflicts': 'Merge conflicts. Resolve manually.',
  'system.git.mergeFailed': 'Merge failed',

  'system.projectsFolder.notAbsolute': 'The projects folder must be an absolute path',
  'system.projectsFolder.closeSessions': 'Close its running terminal sessions first',
  'system.projectsFolder.notRegistered': 'Not a registered project',
  'system.projectsFolder.folderExists': (p: { name: string }) => `A folder named "${p.name}" already exists there`,

  'system.project.folderNotFound': 'Folder not found',
  'system.project.notDirectory': 'Path is not a directory',
  'system.project.notGitRepo': 'Selected folder is not a git repository. Run `git init` or pick another folder.',
  'system.project.gitInitFailed':
    'Could not initialize git. Install via `xcode-select --install` (macOS) or your package manager (Linux).',
  'system.project.gitRequired':
    'Git is required. Install via `xcode-select --install` (macOS) or your package manager (Linux).',
  'system.project.locationNotAbsolute': 'The project location must be an absolute path',
  'system.project.invalidName': 'Invalid project name',
  'system.project.nameTaken': 'A project with this name already exists',
  'system.project.unknownError': 'Unknown error occurred',

  'system.clone.invalidRepoName': 'Invalid repository name',
  'system.clone.folderTaken': (p: { name: string }) => `A folder named ${p.name} already exists in that location`,
  'system.clone.accessDenied': (p: { slug: string }) =>
    `GitHub refused access to ${p.slug}. Run \`gh auth login\` in a terminal.`,
  'system.clone.notFound': (p: { slug: string }) =>
    `${p.slug} was not found. Check the name, or run \`gh auth login\` if it is private.`,
  'system.clone.unreachable': 'Could not reach GitHub.',
  'system.clone.failed': (p: { slug: string }) => `Could not clone ${p.slug}.`,

  'system.sandbox.label.host': 'Host',
  'system.sandbox.label.sandbox': 'Sandbox',
  'system.sandbox.label.custom': 'Custom',
  'system.notify.asksToRun': (p: { label: string; command: string }) => `${p.label} asks to run ${p.command}`,
  'system.clone.connecting': 'Connecting',
  'system.clone.notListed': 'That clone is no longer listed',
  'system.clone.stillRunning': 'That clone is still running',
};
