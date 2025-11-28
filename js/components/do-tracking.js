const DoTracking = {
    name: 'DoTracking',
    props: {
        trackingData: {
            type: Array,
            required: true
        }
    },
    emits: ['create-order'],
    data() {
        return {

            search: {
                query: '',
                type: 'nomorDO'
            },


            searchResult: null,
            showResult: false
        };
    },
    methods: {

        handleSearch() {
            if (!this.search.query.trim()) {
                alert('Masukkan nomor DO atau NIM untuk mencari');
                return;
            }


            const query = this.search.query.trim();
            const result = this.trackingData.find(item => {
                if (this.search.type === 'nomorDO') {
                    return item.nomorDO.toLowerCase() === query.toLowerCase();
                } else {
                    return item.nim === query;
                }
            });

            if (result) {
                this.searchResult = result;
                this.showResult = true;
            } else {
                this.searchResult = null;
                this.showResult = false;
                alert(`Data tracking tidak ditemukan untuk ${this.search.type === 'nomorDO' ? 'Nomor DO' : 'NIM'}: ${query}`);
            }
        },


        handleClear() {
            this.search.query = '';
            this.searchResult = null;
            this.showResult = false;
        },


        handleKeyboard(event) {
            if (event.key === 'Enter') {
                this.handleSearch();
            } else if (event.key === 'Escape') {
                this.handleClear();
            }
        },


        formatDate(date) {
            return API.formatDate(date);
        },


        formatDateTime(datetime) {
            return API.formatDateTime(datetime);
        },


        formatCurrency(amount) {
            return API.formatCurrency(amount);
        },


        getStatusClass(status) {
            if (status === 'Terkirim') return 'badge-success';
            if (status === 'Dalam Pengiriman') return 'badge-warning';
            return 'badge-secondary';
        }
    },
    mounted() {
        this.$nextTick(() => {
            lucide.createIcons();
        });
    },
    updated() {
        this.$nextTick(() => {
            lucide.createIcons();
        });
    },
    template: `
        <div class="do-tracking-container">
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">
                        <i data-lucide="truck"></i>
                        Tracking Delivery Order
                    </h2>
                </div>

                <!-- Search Form -->
                <div class="toolbar">
                    <div class="filter-group">
                        <label>Cari berdasarkan:</label>
                        <select v-model="search.type" class="form-select">
                            <option value="nomorDO">Nomor DO</option>
                            <option value="nim">NIM</option>
                        </select>
                    </div>

                    <div class="filter-group" style="flex: 1;">
                        <label>{{ search.type === 'nomorDO' ? 'Nomor DO' : 'NIM' }}:</label>
                        <input
                            v-model="search.query"
                            type="text"
                            class="form-input"
                            :placeholder="search.type === 'nomorDO' ? 'Contoh: DO2025-0001' : 'Contoh: 123456789'"
                            @keydown="handleKeyboard"
                        >
                        <span class="form-hint">Tekan <strong>Enter</strong> untuk cari, <strong>Esc</strong> untuk clear</span>
                    </div>

                    <button class="btn btn-primary" @click="handleSearch">
                        <i data-lucide="search"></i>
                        Cari
                    </button>

                    <button class="btn btn-secondary" @click="handleClear">
                        <i data-lucide="x"></i>
                        Clear
                    </button>

                    <button class="btn btn-success" @click="$emit('create-order')" style="margin-left: auto;">
                        <i data-lucide="plus-circle"></i>
                        Buat Order Baru
                    </button>
                </div>

                <!-- Search Result -->
                <div v-if="showResult && searchResult" class="search-result">
                    <div class="result-header">
                        <h3>
                            <i data-lucide="package-check"></i>
                            Detail Pengiriman
                        </h3>
                        <span :class="['badge', getStatusClass(searchResult.status)]">
                            <i v-if="searchResult.status === 'Terkirim'" data-lucide="check-circle"></i>
                            {{ searchResult.status }}
                        </span>
                    </div>

                    <div class="result-grid">
                        <div class="result-item">
                            <label>Nomor DO</label>
                            <strong>{{ searchResult.nomorDO }}</strong>
                        </div>

                        <div class="result-item">
                            <label>NIM</label>
                            <strong>{{ searchResult.nim }}</strong>
                        </div>

                        <div class="result-item">
                            <label>Nama</label>
                            <strong>{{ searchResult.nama }}</strong>
                        </div>

                        <div class="result-item">
                            <label>Ekspedisi</label>
                            <strong>{{ searchResult.ekspedisi }}</strong>
                        </div>

                        <div class="result-item">
                            <label>Tanggal Kirim</label>
                            <strong>{{ formatDate(searchResult.tanggalKirim) }}</strong>
                        </div>

                        <div class="result-item">
                            <label>Paket</label>
                            <strong>{{ searchResult.paket }}</strong>
                        </div>

                        <div class="result-item">
                            <label>Total Harga</label>
                            <strong class="currency">{{ formatCurrency(searchResult.total) }}</strong>
                        </div>
                    </div>

                    <!-- Progress Timeline -->
                    <div class="progress-section">
                        <h4>
                            <i data-lucide="map-pin"></i>
                            Riwayat Perjalanan
                        </h4>
                        <div class="timeline">
                            <div
                                v-for="(item, index) in searchResult.perjalanan"
                                :key="index"
                                class="timeline-item"
                            >
                                <div class="timeline-marker"></div>
                                <div class="timeline-content">
                                    <div class="timeline-time">{{ formatDateTime(item.waktu) }}</div>
                                    <div class="timeline-text">{{ item.keterangan }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Empty State -->
                <div v-else-if="!showResult" class="empty-state">
                    <i data-lucide="search"></i>
                    <h3>Cari Tracking Pengiriman</h3>
                    <p>Masukkan Nomor DO atau NIM untuk melihat status pengiriman</p>
                </div>
            </div>
        </div>
    `
};