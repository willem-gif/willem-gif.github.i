var stokApp = new Vue({
  el: "#stokApp",

  data: {
    // ===== Data Utama =====
    bahanAjar: app.stok,
    upbjjList: app.upbjjList,
    kategoriList: app.kategoriList,

    // ===== Filter =====
    filterUPBJJ: "",
    filterKategori: "",
    filterStatus: "",
    sortBy: "",
    filteredKategoriList: [],

    // ===== Modal =====
    showModal: false,
    modalMode: "add", // add | edit
    form: {
      kode: "",
      judul: "",
      kategori: "",
      upbjj: "",
      lokasiRak: "",
      harga: 0,
      qty: 0,
      safety: 0,
      catatanHTML: "",
    },
  },

  computed: {
    // ========== Filter kategori dynamic berdasarkan UPBJJ ==========
    filteredKategoriList() {
      if (!this.filterUPBJJ) return [];

      const kategoriSet = new Set(
        this.bahanAjar
          .filter(item => item.upbjj === this.filterUPBJJ)
          .map(item => item.kategori)
      );

      return [...kategoriSet];
    },

    // ========== Filter + Sort Tabel ==========
    filteredData() {
      let data = [...this.bahanAjar];

      // Filter UPBJJ
      if (this.filterUPBJJ) {
        data = data.filter(item => item.upbjj === this.filterUPBJJ);
      }

      // Filter Kategori
      if (this.filterKategori) {
        data = data.filter(item => item.kategori === this.filterKategori);
      }

      // Filter Status
      if (this.filterStatus) {
        data = data.filter(item => this.getStatus(item) === this.filterStatus);
      }

      // Sorting
      const sorting = {
        judul: (a, b) => a.judul.localeCompare(b.judul),
        stok: (a, b) => b.qty - a.qty,
        harga: (a, b) => b.harga - a.harga,
      };

      if (sorting[this.sortBy]) {
        data.sort(sorting[this.sortBy]);
      }

      return data;
    },
  },

  watch: {
    // Reset kategori saat UPBJJ berubah
    filterUPBJJ(newVal) {
      if (!newVal) {
        this.filteredKategoriList = [];
        this.filterKategori = "";
        return;
      }

      const kategoriSet = new Set(
        this.bahanAjar
          .filter(item => item.upbjj === newVal)
          .map(item => item.kategori)
      );

      this.filteredKategoriList = [...kategoriSet];
      this.filterKategori = "";
    },
  },

  methods: {
    // ===== Status Barang =====
    getStatus(item) {
      if (item.qty === 0) return "Kosong";
      if (item.qty < item.safety) return "Menipis";
      return "Aman";
    },

    getStatusClass(item) {
      return {
        Kosong: "status-kosong",
        Menipis: "status-menipis",
        Aman: "status-aman",
      }[this.getStatus(item)];
    },

    // ===== Reset Filter =====
    resetFilter() {
      this.filterUPBJJ = "";
      this.filterKategori = "";
      this.filterStatus = "";
      this.sortBy = "";
    },

    // ===== Modal =====
    openModal(mode, item = null) {
      this.modalMode = mode;

      this.form = mode === "edit" && item
        ? { ...item }
        : this.getEmptyForm();

      this.showModal = true;
    },

    closeModal() {
      this.showModal = false;
    },

    getEmptyForm() {
      return {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      };
    },

    // ===== Validasi =====
    validateForm() {
      const requiredText = [
        { key: "kode", msg: "Kode bahan ajar wajib diisi!" },
        { key: "judul", msg: "Judul bahan ajar wajib diisi!" },
        { key: "lokasiRak", msg: "Lokasi rak wajib diisi!" },
      ];

      const requiredSelect = [
        { key: "kategori", msg: "Kategori bahan ajar wajib dipilih!" },
        { key: "upbjj", msg: "UPBJJ wajib dipilih!" },
      ];

      for (const field of requiredText) {
        if (!this.form[field.key]?.trim()) {
          this.showWarning(field.msg);
          return false;
        }
      }

      for (const field of requiredSelect) {
        if (!this.form[field.key]) {
          this.showWarning(field.msg);
          return false;
        }
      }

      if (this.form.safety < 0) return this.showWarning("Safety stock tidak boleh minus!");
      if (this.form.qty < 0) return this.showWarning("Qty tidak boleh minus!");
      if (this.form.harga <= 0) return this.showWarning("Harga harus lebih dari 0!");

      return true;
    },

    showWarning(msg) {
      Swal.fire({
        icon: "warning",
        title: "Oops...",
        text: msg,
      });
    },

    // ===== Simpan Data =====
    saveBahanAjar() {
      if (!this.validateForm()) return;

      if (this.modalMode === "add") {
        // Cek duplikasi kode
        const exists = this.bahanAjar.some(x => x.kode === this.form.kode);
        if (exists) {
          Swal.fire({
            icon: "error",
            title: "Duplikat!",
            text: "Kode bahan ajar sudah ada!",
          });
          return;
        }

        this.bahanAjar.push({ ...this.form });
      }

      if (this.modalMode === "edit") {
        const index = this.bahanAjar.findIndex(x => x.kode === this.form.kode);
        if (index !== -1) {
          Vue.set(this.bahanAjar, index, { ...this.form });
        }
      }

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: this.modalMode === "add" ? "Bahan ajar ditambahkan." : "Bahan ajar diperbarui.",
        timer: 1500,
        showConfirmButton: false,
      });

      this.closeModal();
    },
  },
});
