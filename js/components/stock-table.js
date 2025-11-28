const StockTable = {
    name: 'StockTable',
    components: {
        StatusBadge,
        AppModal
    },
    props: {
        data: {
            type: Array,
            required: true
        },
        upbjjList: {
            type: Array,
            required: true
        },
        kategoriList: {
            type: Array,
            required: true
        }
    },
    emits: ['create', 'update', 'delete'],
    data() {
        return {

            filters: {
                upbjj: '',
                kategori: '',
                search: '',
                stokMenipis: false
            },


            sort: {
                field: '',
                direction: 'asc'
            },


            showFormModal: false,
            showDeleteModal: false,


            form: {
                mode: 'create',
                data: this.getEmptyFormData(),
                errors: {}
            },


            itemToDelete: null
        };
    },
    computed: {

        filteredData() {
            let result = [...this.data];


            if (this.filters.upbjj) {
                result = result.filter(item => item.upbjj === this.filters.upbjj);
            }


            if (this.filters.kategori) {
                result = result.filter(item => item.kategori === this.filters.kategori);
            }


            if (this.filters.search) {
                const search = this.filters.search.toLowerCase();
                result = result.filter(item =>
                    item.kode.toLowerCase().includes(search) ||
                    item.judul.toLowerCase().includes(search)
                );
            }


            if (this.filters.stokMenipis) {
                result = result.filter(item => item.qty < item.safety);
            }

            if (this.sort.field) {
                result.sort((a, b) => {
                    let aVal = a[this.sort.field];
                    let bVal = b[this.sort.field];


                    if (typeof aVal === 'string') {
                        aVal = aVal.toLowerCase();
                        bVal = bVal.toLowerCase();
                    }

                    if (aVal < bVal) return this.sort.direction === 'asc' ? -1 : 1;
                    if (aVal > bVal) return this.sort.direction === 'asc' ? 1 : -1;
                    return 0;
                });
            }

            return result;
        },


        availableKategori() {
            if (!this.filters.upbjj) {
                return this.kategoriList;
            }


            const upbjjData = this.data.filter(item => item.upbjj === this.filters.upbjj);
            const kategoriSet = new Set(upbjjData.map(item => item.kategori));

            return this.kategoriList.filter(k => kategoriSet.has(k));
        }
    },
    watch: {

        'filters.upbjj'(newVal, oldVal) {
            if (newVal !== oldVal && this.filters.kategori) {

                if (!this.availableKategori.includes(this.filters.kategori)) {
                    this.filters.kategori = '';
                }
            }
        },


        'filters.search': {
            handler(newVal) {

                clearTimeout(this.searchDebounce);
                this.searchDebounce = setTimeout(() => {
                    console.log('Search query:', newVal);
                }, 300);
            }
        }
    },
    methods: {

        getEmptyFormData() {
            return {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ''
            };
        },


        handleSort(field) {
            if (this.sort.field === field) {

                this.sort.direction = this.sort.direction === 'asc' ? 'desc' : 'asc';
            } else {

                this.sort.field = field;
                this.sort.direction = 'asc';
            }
        },


        getSortIcon(field) {
            if (this.sort.field !== field) return 'chevrons-up-down';
            return this.sort.direction === 'asc' ? 'chevron-up' : 'chevron-down';
        },


        resetFilters() {
            this.filters.upbjj = '';
            this.filters.kategori = '';
            this.filters.search = '';
            this.filters.stokMenipis = false;
            this.sort.field = '';
            this.sort.direction = 'asc';
        },


        openCreateForm() {
            this.form.mode = 'create';
            this.form.data = this.getEmptyFormData();
            this.form.errors = {};
            this.showFormModal = true;
        },


        openUpdateForm(item) {
            this.form.mode = 'update';
            this.form.data = { ...item };
            this.form.errors = {};
            this.showFormModal = true;
        },


        validateForm() {
            const errors = {};

            if (!this.form.data.kode) errors.kode = 'Kode wajib diisi';
            if (!this.form.data.judul) errors.judul = 'Judul wajib diisi';
            if (!this.form.data.kategori) errors.kategori = 'Kategori wajib diisi';
            if (!this.form.data.upbjj) errors.upbjj = 'UPBJJ wajib diisi';
            if (!this.form.data.lokasiRak) errors.lokasiRak = 'Lokasi Rak wajib diisi';
            if (this.form.data.harga <= 0) errors.harga = 'Harga harus lebih dari 0';
            if (this.form.data.qty < 0) errors.qty = 'Qty tidak boleh negatif';
            if (this.form.data.safety < 0) errors.safety = 'Safety stock tidak boleh negatif';

            this.form.errors = errors;
            return Object.keys(errors).length === 0;
        },


        handleFormSubmit() {
            if (!this.validateForm()) return;

            if (this.form.mode === 'create') {
                this.$emit('create', { ...this.form.data });
            } else {
                this.$emit('update', { ...this.form.data });
            }

            this.showFormModal = false;
        },


        openDeleteConfirm(item) {
            this.itemToDelete = item;
            this.showDeleteModal = true;
        },


        handleDeleteConfirm() {
            if (this.itemToDelete) {
                this.$emit('delete', this.itemToDelete);
                this.showDeleteModal = false;
                this.itemToDelete = null;
            }
        },


        formatCurrency(amount) {
            return API.formatCurrency(amount);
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
        <div class="stock-table-container">
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">
                        <i data-lucide="package"></i>
                        Stok Bahan Ajar
                    </h2>
                    <button class="btn btn-primary" @click="openCreateForm">
                        <i data-lucide="plus"></i>
                        Tambah Bahan Ajar
                    </button>
                </div>

                <!-- Filters & Toolbar -->
                <div class="toolbar">
                    <div class="filter-group">
                        <label>UT-Daerah:</label>
                        <select v-model="filters.upbjj" class="form-select">
                            <option value="">Semua UPBJJ</option>
                            <option v-for="upbjj in upbjjList" :key="upbjj" :value="upbjj">
                                {{ upbjj }}
                            </option>
                        </select>
                    </div>

                    <div class="filter-group" v-if="filters.upbjj">
                        <label>Kategori:</label>
                        <select v-model="filters.kategori" class="form-select">
                            <option value="">Semua Kategori</option>
                            <option v-for="kategori in availableKategori" :key="kategori" :value="kategori">
                                {{ kategori }}
                            </option>
                        </select>
                    </div>

                    <div class="filter-group">
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: var(--font-size-sm); font-weight: 500; color: var(--color-neutral-700);">
                            <input type="checkbox" v-model="filters.stokMenipis" style="width: 16px; height: 16px; accent-color: var(--color-primary);">
                            Stok Menipis
                        </label>
                    </div>

                    <div class="filter-group" style="flex: 1;">
                        <label>Cari:</label>
                        <input
                            v-model="filters.search"
                            type="text"
                            class="form-input"
                            placeholder="Cari kode atau judul..."
                        >
                    </div>

                    <button class="btn btn-secondary" @click="resetFilters">
                        <i data-lucide="x"></i>
                        Reset
                    </button>
                </div>

                <!-- Table -->
                <div class="table-wrapper">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Kode</th>
                                <th @click="handleSort('judul')" style="cursor: pointer;">
                                    Judul
                                    <i :data-lucide="getSortIcon('judul')" style="width: 14px; height: 14px; margin-left: 4px;"></i>
                                </th>
                                <th>Kategori</th>
                                <th>UT-Daerah</th>
                                <th>Lokasi Rak</th>
                                <th @click="handleSort('harga')" style="cursor: pointer;">
                                    Harga
                                    <i :data-lucide="getSortIcon('harga')" style="width: 14px; height: 14px; margin-left: 4px;"></i>
                                </th>
                                <th @click="handleSort('qty')" style="cursor: pointer;">
                                    Qty
                                    <i :data-lucide="getSortIcon('qty')" style="width: 14px; height: 14px; margin-left: 4px;"></i>
                                </th>
                                <th>Safety</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="filteredData.length === 0">
                                <td colspan="11" class="empty-state">
                                    <i data-lucide="inbox"></i>
                                    <h3>Tidak ada data</h3>
                                    <p>Coba ubah filter atau tambah data baru</p>
                                </td>
                            </tr>
                            <tr v-for="item in filteredData" :key="item.kode">
                                <td><strong>{{ item.kode }}</strong></td>
                                <td>{{ item.judul }}</td>
                                <td>{{ item.kategori }}</td>
                                <td>{{ item.upbjj }}</td>
                                <td>{{ item.lokasiRak }}</td>
                                <td class="currency">{{ formatCurrency(item.harga) }}</td>
                                <td class="text-center">{{ item.qty }}</td>
                                <td class="text-center">{{ item.safety }}</td>
                                <td style="overflow: visible;">
                                    <div class="tooltip">
                                        <status-badge :qty="item.qty" :safety="item.safety"></status-badge>
                                        <div v-if="item.catatanHTML" class="tooltip-content" v-html="item.catatanHTML"></div>
                                    </div>
                                </td>
                                <td>
                                    <div class="table-actions">
                                        <button class="btn btn-sm btn-primary" @click="openUpdateForm(item)" title="Edit">
                                            <i data-lucide="edit"></i>
                                        </button>
                                        <button class="btn btn-sm btn-danger" @click="openDeleteConfirm(item)" title="Hapus">
                                            <i data-lucide="trash-2"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Form Modal -->
            <app-modal
                v-if="showFormModal"
                :title="form.mode === 'create' ? 'Tambah Bahan Ajar' : 'Edit Bahan Ajar'"
                type="form"
                @close="showFormModal = false"
                @confirm="handleFormSubmit"
            >
                <form @submit.prevent="handleFormSubmit">
                    <div class="form-grid">
                        <div class="form-group">
                            <label class="form-label required">Kode Mata Kuliah</label>
                            <input
                                v-model="form.data.kode"
                                type="text"
                                class="form-input"
                                :class="{ error: form.errors.kode }"
                                placeholder="Contoh: EKMA4116"
                            >
                            <span v-if="form.errors.kode" class="form-error">{{ form.errors.kode }}</span>
                        </div>

                        <div class="form-group">
                            <label class="form-label required">Judul</label>
                            <input
                                v-model="form.data.judul"
                                type="text"
                                class="form-input"
                                :class="{ error: form.errors.judul }"
                                placeholder="Contoh: Pengantar Manajemen"
                            >
                            <span v-if="form.errors.judul" class="form-error">{{ form.errors.judul }}</span>
                        </div>

                        <div class="form-group">
                            <label class="form-label required">Kategori</label>
                            <select v-model="form.data.kategori" class="form-select" :class="{ error: form.errors.kategori }">
                                <option value="">Pilih Kategori</option>
                                <option v-for="kategori in kategoriList" :key="kategori" :value="kategori">
                                    {{ kategori }}
                                </option>
                            </select>
                            <span v-if="form.errors.kategori" class="form-error">{{ form.errors.kategori }}</span>
                        </div>

                        <div class="form-group">
                            <label class="form-label required">UT-Daerah</label>
                            <select v-model="form.data.upbjj" class="form-select" :class="{ error: form.errors.upbjj }">
                                <option value="">Pilih UPBJJ</option>
                                <option v-for="upbjj in upbjjList" :key="upbjj" :value="upbjj">
                                    {{ upbjj }}
                                </option>
                            </select>
                            <span v-if="form.errors.upbjj" class="form-error">{{ form.errors.upbjj }}</span>
                        </div>

                        <div class="form-group">
                            <label class="form-label required">Lokasi Rak</label>
                            <input
                                v-model="form.data.lokasiRak"
                                type="text"
                                class="form-input"
                                :class="{ error: form.errors.lokasiRak }"
                                placeholder="Contoh: R1-A3"
                            >
                            <span v-if="form.errors.lokasiRak" class="form-error">{{ form.errors.lokasiRak }}</span>
                        </div>

                        <div class="form-group">
                            <label class="form-label required">Harga (Rp)</label>
                            <input
                                v-model.number="form.data.harga"
                                type="number"
                                class="form-input"
                                :class="{ error: form.errors.harga }"
                                placeholder="Contoh: 65000"
                            >
                            <span v-if="form.errors.harga" class="form-error">{{ form.errors.harga }}</span>
                        </div>

                        <div class="form-group">
                            <label class="form-label required">Jumlah Stok</label>
                            <input
                                v-model.number="form.data.qty"
                                type="number"
                                class="form-input"
                                :class="{ error: form.errors.qty }"
                                placeholder="Contoh: 28"
                            >
                            <span v-if="form.errors.qty" class="form-error">{{ form.errors.qty }}</span>
                        </div>

                        <div class="form-group">
                            <label class="form-label required">Safety Stock</label>
                            <input
                                v-model.number="form.data.safety"
                                type="number"
                                class="form-input"
                                :class="{ error: form.errors.safety }"
                                placeholder="Contoh: 20"
                            >
                            <span v-if="form.errors.safety" class="form-error">{{ form.errors.safety }}</span>
                        </div>

                        <div class="form-group form-group-full">
                            <label class="form-label">Catatan (HTML)</label>
                            <textarea
                                v-model="form.data.catatanHTML"
                                class="form-textarea"
                                rows="3"
                                placeholder="Contoh: <b>Edisi Terbaru</b>"
                            ></textarea>
                            <span class="form-hint">Mendukung format HTML sederhana</span>
                        </div>
                    </div>
                    <!-- Hidden submit button to enable Enter key submission -->
                    <button type="submit" style="display: none;"></button>
                </form>
            </app-modal>

            <!-- Delete Confirmation Modal -->
            <app-modal
                v-if="showDeleteModal"
                title="Konfirmasi Hapus"
                type="confirm"
                @close="showDeleteModal = false"
                @confirm="handleDeleteConfirm"
            >
                <p>Apakah Anda yakin ingin menghapus bahan ajar berikut?</p>
                <div v-if="itemToDelete" style="margin-top: 1rem; padding: 1rem; background: var(--color-neutral-50); border-radius: var(--radius-md);">
                    <strong>{{ itemToDelete.kode }}</strong> - {{ itemToDelete.judul }}
                </div>
            </app-modal>
        </div>
    `
};