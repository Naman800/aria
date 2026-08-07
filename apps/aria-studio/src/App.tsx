import { useEffect } from 'react';
import { WorkbenchShell } from './core/workbench/WorkbenchShell';
import { commandService } from './core/commands/CommandService';
import './core/keybindings/KeybindingService';

function App() {
  useEffect(() => {
    // Register some dummy commands to demonstrate Command Palette
    commandService.registerCommand({
      id: 'workbench.action.toggleSidebar',
      title: 'View: Toggle Sidebar Visibility',
      execute: async () => {
        console.log('Sidebar toggled');
      }
    });

    commandService.registerCommand({
      id: 'workbench.action.reloadWindow',
      title: 'Developer: Reload Window',
      execute: async () => {
        window.location.reload();
      }
    });

    commandService.registerCommand({
      id: 'aria.connectRuntime',
      title: 'Aria: Connect to Runtime',
      execute: async () => {
        console.log('Connecting to runtime...');
      }
    });
  }, []);

  return (
    <WorkbenchShell />
  );
}

export default App;
