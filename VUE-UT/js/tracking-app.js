var trackingApp = new Vue({
  el: "#trackingApp",

  // ===========================
  // DATA
  // ===========================
  data: {
    pengirimanList: app.pengirimanList,
    paket: app.paket,
    tracking: app.tracking,

    form: {
      nim: "",
      nama: "",
      ekspedisi: "",
      paket: "",
      tanggalKirim: "",
    },

    nextDoNumber: Object.keys(app.tracking).length + 1,

    // Modal Detail
    showDetailModal: false,
    selectedDO: {
      nomor: "",
      data: {
        nim: "",
        nama: "",
        paket: "",
        ekspedisi: "",
        total: 0,
        status: "",
        tanggalKirim: "",
        perjalanan: [],
      },
    },

    totalHarga: 0,
    selectedPaket: {},
  },

  // ===========================
  // COMPUTED
  // ===========================
  computed: {
    nomorDO() {
      return `DO2025-${this.nextDoNumber.toString().padStart(4, "0")}`;
    },
  },

  // ===========================
  // WATCHER
  // ===========================
  watch: {
    "form.paket"(kode) {
      if (!kode) return;

      const paketDipilih = this.paket.find((p) => p.kode === kode);
      this.selectedPaket = paketDipilih || {};
      this.totalHarga = paketDipilih?.harga || 0;

      console.log("Paket dipilih:", kode);
    },

    "form.ekspedisi"(kode) {
      if (kode) console.log("Ekspedisi dipilih:", kode);
    },
  },    

  // ===========================
  // METHODS
  // ===========================
  methods: {
    //---------------------------
    // Format Utility
    //---------------------------
    formatRupiah(value) {
      return `Rp ${value.toLocaleString("id-ID")},-`;
    },

    formatTanggal(tanggal) {
      return new Date(tanggal).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    },

    getEkspedisiName(kode) {
      return this.pengirimanList.find((e) => e.kode === kode)?.nama || kode;
    },

    getStatusClass(status) {
      if (status.includes("Proses")) return "status-badge status-proses";
      if (status.includes("Perjalanan")) return "status-badge status-kirim";
      if (status.includes("Sampai") || status.includes("Diterima"))
        return "status-badge status-sampai";
      return "status-badge status-proses";
    },

    //---------------------------
    // Reset Form
    //---------------------------
    resetForm() {
      this.form = {
        nim: "",
        nama: "",
        ekspedisi: "",
        paket: "",
        tanggalKirim: "",
      };
    },

    //---------------------------
    // Validasi Form (Lebih Ringkas)
    //---------------------------
    validateForm() {
      const required = {
        nim: "NIM wajib diisi!",
        nama: "Nama wajib diisi!",
        ekspedisi: "Pilih ekspedisi pengiriman!",
        paket: "Pilih paket bahan ajar!",
        tanggalKirim: "Tanggal kirim wajib diisi!",
      };

      for (const field in required) {
        if (!this.form[field]?.trim()) {
          Swal.fire({
            icon: "warning",
            title: "Validasi gagal",
            text: required[field],
            confirmButtonColor: "#ff9800",
          });
          return false;
        }
      }
      return true;
    },

    //---------------------------
    // SIMPAN DO
    //---------------------------
    simpanDO() {
      if (!this.validateForm()) return;

      const nomor = this.nomorDO;
      const paketDipilih = this.paket.find((p) => p.kode === this.form.paket);

      // Tambah data tracking baru
      this.$set(this.tracking, nomor, {
        nim: this.form.nim,
        nama: this.form.nama,
        ekspedisi: this.form.ekspedisi,
        paket: paketDipilih.nama,
        total: paketDipilih.harga,
        status: "Dalam Proses",
        tanggalKirim: this.form.tanggalKirim,
        perjalanan: [
          {
            waktu: `${this.form.tanggalKirim} 08:00:00`,
            keterangan: "Pesanan diterima oleh sistem",
          },
        ],
      });

      this.nextDoNumber++;

      // SweetAlert lebih modern
      Swal.fire({
        icon: "success",
        title: "Delivery Order Dibuat!",
        html: `Nomor DO: <strong>${nomor}</strong> berhasil ditambahkan.`,
        showConfirmButton: false,
        timer: 2000,
      });

      this.resetForm();
    },

    //---------------------------
    // Modal Detail DO
    //---------------------------
    openDetailModal(nomor, data) {
      this.selectedDO = { nomor, data };
      this.showDetailModal = true;
    },

    closeDetailModal() {
      this.showDetailModal = false;
    },
  },
});
