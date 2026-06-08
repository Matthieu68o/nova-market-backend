const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Route de test — pour vérifier que le serveur fonctionne
app.get('/', (req, res) => {
  res.send('🚀 NOVA Market Backend — En ligne !');
});

// 💳 Route principale : créer une session de paiement Stripe
app.post('/create-checkout-session', async (req, res) => {
  const { items } = req.body;

  try {
    // Convertir les articles du panier en format Stripe
    const lineItems = items.map(item => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: item.name,
        },
        unit_amount: item.price * 100, // Stripe utilise les centimes
      },
      quantity: 1,
    }));

    // Créer la session de paiement Stripe Checkout
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/success.html`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel.html`,
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error('Erreur Stripe:', error);
    res.status(500).json({ error: error.message });
  }
});

// 🚀 Démarrer le serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Serveur NOVA Market démarré sur le port ${PORT}`);
});
