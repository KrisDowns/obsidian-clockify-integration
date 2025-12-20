import { Plugin } from 'obsidian';
import { ClockifySettingsTab } from './lib/ui/ClockifySettingsTab';
import type { PluginSettings } from './lib/config/PluginSettings';
import { DEFAULT_SETTINGS } from './lib/config/DefaultSettings';
import { reportBlockHandler } from './lib/reports/reportBlockHandler';

export default class ClockifyReportsPlugin extends Plugin {
    public settings: PluginSettings;

    async onload() {
        console.log('Loading Clockify Reports plugin');

        await this.loadSettings();
        this.addSettingTab(new ClockifySettingsTab(this.app, this));

        this.registerMarkdownCodeBlockProcessor('clockify', reportBlockHandler(this));
    }

    onunload() {
        console.log('Unloading Clockify Reports plugin');
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }
}
