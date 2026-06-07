const SCRIPT_URL =
"https://script.google.com/macros/s/AKfycbwnVwiMnnas3Xo6UsjIbnFNLs0L0sFCw0VB4PyfqtTtrbWz1Sz25qWDXSQxtfbAv6CS/exec";

const layanan = {
  motor_kecil: { tarif: 25000, upah: 10000 },
  motor_besar: { tarif: 30000, upah: 15000 },
  mobil: { tarif: 50000, upah: 30000 },
  motor_sendiri: { tarif: 15000, upah: 5000 },
  mobil_sendiri: { tarif: 25000, upah: 5000 }
};

let semuaData = [];

function rupiah(angka) {
  return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

function updateTarif() {

  const jenis = document.getElementById("layanan").value;

  if (!jenis || !layanan[jenis]) {

    document.getElementById("tarif").innerHTML = "Rp 0";
    document.getElementById("upah").innerHTML = "Rp 0";
    document.getElementById("pemilik").innerHTML = "Rp 0";

    return;
  }

  const data = layanan[jenis];

  document.getElementById("tarif").innerHTML =
    rupiah(data.tarif);

  document.getElementById("upah").innerHTML =
    rupiah(data.upah);

  document.getElementById("pemilik").innerHTML =
    rupiah(data.tarif - data.upah);
}

async function simpanTransaksi() {

  const jenis =
    document.getElementById("layanan").value;

  const tanggal =
    document.getElementById("tanggalTransaksi").value;

  if (!jenis)
    return alert("Pilih kendaraan");

  const data = layanan[jenis];

  const nama = {
    motor_kecil: "Motor Kecil",
    motor_besar: "Motor Besar",
    mobil: "Mobil",
    motor_sendiri: "Motor Sendiri",
    mobil_sendiri: "Mobil Sendiri"
  };

  const payload = {
    tanggal,
    jenisData: "TRANSAKSI",
    keterangan: nama[jenis],
    tarif: data.tarif,
    upahPegawai: data.upah,
    bagianPemilik: data.tarif - data.upah
  };

  try {

    await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    alert("Transaksi berhasil");

    document.getElementById("layanan").value = "";
    updateTarif();

    loadData();

  } catch (err) {

    console.error(err);
    alert("Gagal menyimpan transaksi");

  }
}

async function simpanPengeluaran() {

  const tanggal =
    document.getElementById("tanggalPengeluaran").value;

  const keterangan =
    document.getElementById("keterangan").value;

  const nominal =
    document.getElementById("nominal").value;

  if (!keterangan || !nominal)
    return alert("Lengkapi data pengeluaran");

  const payload = {
    tanggal,
    jenisData: "PENGELUARAN",
    keterangan,
    tarif: Number(nominal),
    upahPegawai: 0,
    bagianPemilik: 0
  };

  try {

    await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    alert("Pengeluaran berhasil");

    document.getElementById("keterangan").value = "";
    document.getElementById("nominal").value = "";

    loadData();

  } catch (err) {

    console.error(err);
    alert("Gagal simpan pengeluaran");

  }
}

function getMingguKe(tanggal) {

  const hari =
    new Date(tanggal).getDate();

  if (hari <= 7) return 1;
  if (hari <= 14) return 2;
  if (hari <= 21) return 3;

  return 4;
}

async function loadData() {

  try {

    const response =
      await fetch(SCRIPT_URL);

    const data =
      await response.json();

    semuaData =
      Array.isArray(data) ? data : [];

    updateDashboard(semuaData);

    if (typeof renderTable === "function") {
      renderTable(semuaData);
    }

    if (typeof renderChart === "function") {
      renderChart(semuaData);
    }

  } catch (err) {

    console.error(err);

  }
}

function updateDashboard(data) {

  const bulanDipilih =
    Number(
      document.getElementById("filterBulan").value
    );

  const mingguDipilih =
    Number(
      document.getElementById("filterMinggu").value
    );

  let omzetMinggu = 0;
  let keluarMinggu = 0;
  let pegawaiMinggu = 0;
  let pemilikMinggu = 0;

  let omzetBulan = 0;
  let keluarBulan = 0;
  let pegawaiBulan = 0;
  let pemilikBulan = 0;

  data.forEach(item => {

    if (!item.tanggal) return;

    const tanggal =
      new Date(item.tanggal);

    if (isNaN(tanggal)) return;

    const bulanSama =
      tanggal.getMonth() === bulanDipilih;

    const mingguSama =
      getMingguKe(item.tanggal) === mingguDipilih;

    // BULANAN
    if (bulanSama) {

      if (item.jenisData === "TRANSAKSI") {

        omzetBulan += Number(item.tarif || 0);
        pegawaiBulan += Number(item.upahPegawai || 0);
        pemilikBulan += Number(item.bagianPemilik || 0);

      } else {

        keluarBulan += Number(item.tarif || 0);

      }

    }

    // MINGGUAN
    if (bulanSama && mingguSama) {

      if (item.jenisData === "TRANSAKSI") {

        omzetMinggu += Number(item.tarif || 0);
        pegawaiMinggu += Number(item.upahPegawai || 0);
        pemilikMinggu += Number(item.bagianPemilik || 0);

      } else {

        keluarMinggu += Number(item.tarif || 0);

      }

    }

  });

  document.getElementById("omzetMinggu").innerHTML =
    rupiah(omzetMinggu);

  document.getElementById("pengeluaranMinggu").innerHTML =
    rupiah(keluarMinggu);

  document.getElementById("pegawaiMinggu").innerHTML =
    rupiah(pegawaiMinggu);

  document.getElementById("pemilikMinggu").innerHTML =
    rupiah(pemilikMinggu);

  document.getElementById("labaMinggu").innerHTML =
    rupiah(pemilikMinggu - keluarMinggu);

  document.getElementById("omzetBulan").innerHTML =
    rupiah(omzetBulan);

  document.getElementById("pengeluaranBulan").innerHTML =
    rupiah(keluarBulan);

  document.getElementById("pegawaiBulan").innerHTML =
    rupiah(pegawaiBulan);

  document.getElementById("pemilikBulan").innerHTML =
    rupiah(pemilikBulan);

  document.getElementById("labaBulan").innerHTML =
    rupiah(pemilikBulan - keluarBulan);
}

/* EVENT */
document
  .getElementById("btnTransaksi")
  .addEventListener("click", simpanTransaksi);

document
  .getElementById("btnPengeluaran")
  .addEventListener("click", simpanPengeluaran);

document
  .getElementById("filterBulan")
  .addEventListener("change", () => {
    updateDashboard(semuaData);
  });

document
  .getElementById("filterMinggu")
  .addEventListener("change", () => {
    updateDashboard(semuaData);
  });

/* AUTO DATE */
const hariIni =
  new Date().toISOString().split("T")[0];

document.getElementById("tanggalTransaksi").value =
  hariIni;

document.getElementById("tanggalPengeluaran").value =
  hariIni;

/* DEFAULT FILTER */
document.getElementById("filterBulan").value =
  new Date().getMonth();

document.getElementById("filterMinggu").value = 1;

/* INIT */
loadData();
setInterval(loadData, 30000);