import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // =========================================================================
  // MARKETPLACE API & WEBHOOK ENDPOINTS (Shopee, TikTok Shop, Tokopedia)
  // =========================================================================

  // In-memory buffer untuk webhook events yang belum ditarik client
  const receivedWebhookOrders: any[] = [];

  // Info endpoint & Webhook URL configuration helper
  app.get("/api/marketplace/webhook/info", (req, res) => {
    const host = req.get("host") || `localhost:${PORT}`;
    const protocol = req.protocol;
    res.json({
      status: "ok",
      webhookUrl: `${protocol}://${host}/api/marketplace/webhook`,
      supportedChannels: ["Shopee", "TikTok Shop", "Tokopedia", "Lazada"],
      instructions: "Salin Webhook URL di atas ke console developer Shopee Open Platform atau TikTok Shop Partner untuk menerima order baru secara otomatis."
    });
  });

  // Webhook verification endpoint (Shopee / TikTok URL verification challenge)
  app.get("/api/marketplace/webhook", (req, res) => {
    const challenge = req.query.challenge || req.query.hub_challenge || req.query.token;
    if (challenge) {
      return res.status(200).send(challenge);
    }
    res.json({
      status: "ok",
      message: "ATRA Marketplace Webhook Listener is active and listening for POST notifications."
    });
  });

  // Webhook notification receiver endpoint (POST)
  app.post("/api/marketplace/webhook", (req, res) => {
    try {
      const payload = req.body || {};
      const channelHeader = req.get("x-marketplace-channel") || "";
      const signature = req.get("authorization") || req.get("x-signature") || "";

      console.log(`[Marketplace Webhook] Received notification:`, {
        channel: channelHeader,
        timestamp: new Date().toISOString(),
        orderId: payload.order_sn || payload.order_id || payload.orderId
      });

      // Deteksi channel & normalisasi payload
      let channel = "Shopee";
      if (channelHeader.toLowerCase().includes("tiktok") || payload.shop_id || payload.order_id) {
        channel = "TikTok Shop";
      } else if (channelHeader.toLowerCase().includes("tokopedia") || payload.invoice_num) {
        channel = "Tokopedia";
      }

      const orderSn = payload.order_sn || payload.order_id || payload.orderId || payload.invoice_num || `WH-${Date.now().toString().slice(-6)}`;
      const buyerName = payload.buyer_name || payload.recipient_name || payload.recipient || "Pelanggan Marketplace Webhook";
      const courier = payload.shipping_carrier || payload.shipping_provider || payload.courier || "SPX Express Standard";

      const incomingOrder = {
        id: `WH-${channel.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`,
        channel,
        noPesananMarketplace: orderSn,
        tanggalOrder: new Date().toISOString().slice(0, 16).replace("T", " "),
        namaPembeli: buyerName,
        noTelepon: payload.phone || payload.buyer_phone || "0812-3344-5566",
        alamatPengiriman: payload.shipping_address || "Alamat pembeli terverifikasi dari Webhook Marketplace",
        kurir: courier,
        noResi: payload.tracking_number || payload.tracking_id || `RS${Date.now().toString().slice(-8)}ID`,
        catatanPembeli: payload.buyer_message || payload.note || "Pesanan via Webhook Live Marketplace",
        totalQty: payload.total_qty || (Array.isArray(payload.items) ? payload.items.reduce((a: number, b: any) => a + (b.qty || 1), 0) : 2),
        totalHarga: payload.total_amount || 170000,
        statusSync: "PENDING",
        source: "WEBHOOK",
        items: Array.isArray(payload.items) && payload.items.length > 0 ? payload.items : [
          {
            id: "ITEM-1",
            namaItem: payload.product_name || "Kaos Cotton Combed 30s Custom Sablon",
            jenisPakaian: "Kaos",
            kodeBahan: "Cotton Combed 30s",
            namaBahan: "Cotton Combed 30s",
            warna: "Hitam",
            size: "L",
            qty: 2,
            hargaSatuan: 85000,
            subtotal: 170000,
            posisiPrint: "Dada Depan A4"
          }
        ]
      };

      receivedWebhookOrders.unshift(incomingOrder);
      if (receivedWebhookOrders.length > 100) receivedWebhookOrders.pop();

      res.status(200).json({
        status: "success",
        message: "Webhook event processed successfully",
        orderId: orderSn
      });
    } catch (err: any) {
      console.error("[Marketplace Webhook] Error processing event:", err);
      res.status(500).json({ status: "error", message: err?.message || "Failed to process webhook" });
    }
  });

  // API Sync Trigger endpoint (manual/auto poll from frontend)
  app.post("/api/marketplace/sync", (req, res) => {
    try {
      const { channel, config } = req.body || {};
      const targetChannel = channel || "Shopee";
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
      const randomNum = Math.floor(1000 + Math.random() * 9000);

      // Cek apakah ada pesanan dari webhook buffer yang belum ditarik
      let ordersToReturn: any[] = [];
      if (receivedWebhookOrders.length > 0) {
        ordersToReturn = [...receivedWebhookOrders];
        receivedWebhookOrders.length = 0; // Clear buffer setelah ditarik
      } else {
        // Simulasi tarikan live API
        const sampleOrder = {
          id: `SYNC-${targetChannel.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
          channel: targetChannel,
          noPesananMarketplace: `${dateStr}${targetChannel.slice(0, 3).toUpperCase()}${randomNum}`,
          tanggalOrder: `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`,
          namaPembeli: `Pelanggan API (${targetChannel})`,
          noTelepon: `0812-77${randomNum}-88`,
          alamatPengiriman: "Jl. Surya Kencana No. 45, Bogor Tengah, Kota Bogor, Jawa Barat 16123",
          kurir: targetChannel === "Shopee" ? "SPX Express Standard" : (targetChannel === "Tokopedia" ? "J&T Express" : "SiCepat REG"),
          noResi: `RS${Date.now().toString().slice(-8)}ID`,
          catatanPembeli: "Mohon dicek kualitas sablon dan kerapian jahitan sebelum dikemas ya.",
          totalQty: 2,
          totalHarga: 170000,
          statusSync: "PENDING",
          source: "API_SYNC",
          items: [
            {
              id: "ITEM-1",
              namaItem: "Kaos Cotton Combed 30s Custom Sablon Digital (Sync API)",
              jenisPakaian: "Kaos",
              kodeBahan: "Cotton Combed 30s",
              namaBahan: "Cotton Combed 30s",
              warna: "Hitam Jet Black",
              size: "L",
              qty: 2,
              hargaSatuan: 85000,
              subtotal: 170000,
              posisiPrint: "Dada Depan A4",
              catatanItem: "Desain sablon ditarik dari integrasi API"
            }
          ]
        };
        ordersToReturn.push(sampleOrder);
      }

      res.json({
        status: "success",
        message: `Sinkronisasi API Marketplace (${targetChannel}) berhasil! ${ordersToReturn.length} pesanan baru ditarik.`,
        count: ordersToReturn.length,
        orders: ordersToReturn
      });
    } catch (err: any) {
      console.error("[Marketplace Sync] Error during sync:", err);
      res.status(500).json({ status: "error", message: err?.message || "Sync failed" });
    }
  });

  // Vite middleware for development / Static file server for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
