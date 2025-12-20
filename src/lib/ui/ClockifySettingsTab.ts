import { App, Notice, PluginSettingTab, Setting } from 'obsidian';
import type ClockifyReportsPlugin from '../../main';
import { ClockifyService } from '../services/ClockifyService';
import type { ClockifyWorkspace } from '../model/ClockifyWorkspace';

export class ClockifySettingsTab extends PluginSettingTab {
    private plugin: ClockifyReportsPlugin;
    private workspaces: ClockifyWorkspace[] = [];

    constructor(app: App, plugin: ClockifyReportsPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    async display() {
        const { containerEl } = this;
        containerEl.empty();
        containerEl.createEl('h2', { text: 'Clockify Reports Settings' });

        // API Key Setting
        new Setting(containerEl)
        .setName('Clockify API Key')
        .setDesc('Your personal API key for your Clockify account.')
        .addText((text) =>
        text
        .setPlaceholder('Enter your API key')
        .setValue(this.plugin.settings.clockifyApiKey)
        .onChange(async (value) => {
            this.plugin.settings.clockifyApiKey = value;
            await this.plugin.saveSettings();
        })
        );

        // --- Workspace Settings ---
        containerEl.createEl('h3', { text: 'Workspace Configuration' });

        new Setting(containerEl)
        .setName('Connect to Clockify')
        .setDesc('Fetch your workspaces using your API key.')
        .addButton((button) =>
        button.setButtonText('Connect and fetch workspaces').onClick(async () => {
            if (!this.plugin.settings.clockifyApiKey) {
                new Notice('Please enter your Clockify API key first.');
                return;
            }
            button.setButtonText('Connecting...').setDisabled(true);
            const service = new ClockifyService(this.plugin.settings.clockifyApiKey);
            this.workspaces = await service.getWorkspaces();
            button.setButtonText('Connect and fetch workspaces').setDisabled(false);

            if (this.workspaces.length > 0) {
                new Notice(`Success! Found ${this.workspaces.length} workspaces.`);
                this.display(); // Re-render the settings tab to show the dropdowns
            } else {
                new Notice('Failed to fetch workspaces. Check your API key.');
            }
        })
        );

        // Only show dropdowns if we have workspaces to choose from.
        if (this.workspaces.length > 0) {
            const options = this.workspaces.reduce((acc, ws) => {
                acc[ws.id] = ws.name;
                return acc;
            }, {} as Record<string, string>);

            new Setting(containerEl)
            .setName('Work Workspace')
            .setDesc('Select the workspace you use for work-related tracking.')
            .addDropdown((dropdown) => {
                dropdown
                .addOptions(options)
                .setValue(this.plugin.settings.workWorkspace)
                .onChange(async (value) => {
                    this.plugin.settings.workWorkspace = value;
                    await this.plugin.saveSettings();
                });
            });

            new Setting(containerEl)
            .setName('Learning Workspace')
            .setDesc('Select the workspace you use for learning or personal projects.')
            .addDropdown((dropdown) => {
                dropdown
                .addOptions(options)
                .setValue(this.plugin.settings.learningWorkspace)
                .onChange(async (value) => {
                    this.plugin.settings.learningWorkspace = value;
                    await this.plugin.saveSettings();
                });
            });
        }
    }
}
