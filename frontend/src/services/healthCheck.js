// frontend/src/services/healthCheck.js

import { healthAPI } from './api';

class HealthCheckService {
    constructor() {
        this.checkInterval = 30000; // 30 seconds
        this.listeners = [];
        this.status = {
            healthy: true,
            services: {}
        };
    }

    start() {
        this.checkHealth();
        this.intervalId = setInterval(() => this.checkHealth(), this.checkInterval);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }

    addListener(callback) {
        this.listeners.push(callback);
        // Immediately notify new listener of current status
        callback(this.status);
    }

    removeListener(callback) {
        this.listeners = this.listeners.filter(listener => listener !== callback);
    }

    notifyListeners() {
        this.listeners.forEach(listener => listener(this.status));
    }

    async checkHealth() {
        try {
            const response = await healthAPI.check();
            this.status = response.data;
        } catch (error) {
            this.status = {
                healthy: false,
                services: {
                    api: 'error: Unable to connect to backend service'
                }
            };
        }
        this.notifyListeners();
    }
}

// Create singleton instance
const healthCheckService = new HealthCheckService();
export default healthCheckService;
