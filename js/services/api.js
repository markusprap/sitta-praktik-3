



const API = {

    baseURL: './data/',


    cache: {
        data: null,
        timestamp: null
    },


    async fetchData() {

        const now = Date.now();
        if (this.cache.data && this.cache.timestamp && (now - this.cache.timestamp < 300000)) {
            return this.cache.data;
        }

        try {
            const response = await fetch(`${this.baseURL}dataBahanAjar.json`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();


            data.trackingParsed = this.parseTrackingData(data.tracking);


            this.cache.data = data;
            this.cache.timestamp = now;

            return data;
        } catch (error) {
            console.error('Error fetching data:', error);
            throw error;
        }
    },


    parseTrackingData(trackingArray) {
        if (!Array.isArray(trackingArray)) return [];

        const parsed = [];
        const seen = new Set();

        trackingArray.forEach(item => {

            const nomorDO = Object.keys(item)[0];
            const data = item[nomorDO];


            if (seen.has(nomorDO)) return;
            seen.add(nomorDO);


            parsed.push({
                nomorDO,
                ...data
            });
        });

        return parsed;
    },


    async getStok() {
        const data = await this.fetchData();
        return data.stok || [];
    },


    async getTracking() {
        const data = await this.fetchData();
        return data.trackingParsed || [];
    },


    async getPaket() {
        const data = await this.fetchData();
        return data.paket || [];
    },


    async getUpbjjList() {
        const data = await this.fetchData();
        return data.upbjjList || [];
    },


    async getKategoriList() {
        const data = await this.fetchData();
        return data.kategoriList || [];
    },


    async getPengirimanList() {
        const data = await this.fetchData();
        return data.pengirimanList || [];
    },


    async getNextDONumber() {
        const tracking = await this.getTracking();
        const year = new Date().getFullYear();

        if (tracking.length === 0) {
            return `DO${year}-001`;
        }


        const currentYearDOs = tracking
            .filter(t => t.nomorDO.startsWith(`DO${year}`))
            .map(t => {
                const match = t.nomorDO.match(/DO\d{4}-(\d+)/);
                return match ? parseInt(match[1]) : 0;
            });

        const maxSequence = currentYearDOs.length > 0 ? Math.max(...currentYearDOs) : 0;
        const nextSequence = (maxSequence + 1).toString().padStart(4, '0');

        return `DO${year}-${nextSequence}`;
    },


    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    },


    formatDate(date) {
        const d = new Date(date);
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(d);
    },


    formatDateTime(datetime) {
        const d = new Date(datetime);
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }).format(d);
    }
};