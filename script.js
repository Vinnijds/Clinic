(() => {
    'use strict';

    /**
     * CONFIGURAÇÃO CENTRAL DA CLÍNICA
     * Altere aqui os dados reais uma única vez — todos os links de WhatsApp,
     * telefone, e-mail, redes sociais, endereço, Maps e CRFa se atualizam sozinhos.
     */
    const CLINIC_CONFIG = {
        whatsappNumber: '55', // Ex: '5581999999999' (DDI + DDD + número, só dígitos)
        whatsappDisplay: '(XX) XXXX-XXXX',
        email: 'fonokids@gmail.com',
        address: 'Rua do Morango, nº 133 · Centro de Brejo',
        mapsQuery: 'Rua do Morango, 133, Centro de Brejo',
        hours: 'Segunda a Sexta · 08h às 18h',
        crfa: 'CRFa · Fonoaudiologia',
        instagramUrl: '', // Ex: 'https://instagram.com/fonokids'
        facebookUrl: '',  // Ex: 'https://facebook.com/fonokids'
    };

    const buildWhatsappUrl = (text) =>
        `https://wa.me/${CLINIC_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

    const applyClinicConfig = () => {
        document.querySelectorAll('[data-whatsapp]').forEach((el) => {
            el.href = buildWhatsappUrl(el.dataset.whatsapp || 'Olá! Gostaria de falar com a FonoKids.');
        });
        document.querySelectorAll('[data-clinic-phone]').forEach((el) => {
            el.textContent = CLINIC_CONFIG.whatsappDisplay;
        });
        document.querySelectorAll('[data-clinic-email]').forEach((el) => {
            el.textContent = CLINIC_CONFIG.email;
            if (el.tagName === 'A') el.href = `mailto:${CLINIC_CONFIG.email}`;
        });
        document.querySelectorAll('[data-clinic-address]').forEach((el) => {
            el.textContent = CLINIC_CONFIG.address;
        });
        document.querySelectorAll('[data-clinic-hours]').forEach((el) => {
            el.textContent = CLINIC_CONFIG.hours;
        });
        document.querySelectorAll('[data-clinic-crfa]').forEach((el) => {
            el.textContent = CLINIC_CONFIG.crfa;
        });
        document.querySelectorAll('[data-clinic-maps]').forEach((el) => {
            el.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLINIC_CONFIG.mapsQuery)}`;
        });
        document.querySelectorAll('[data-clinic-instagram]').forEach((el) => {
            if (CLINIC_CONFIG.instagramUrl) {
                el.href = CLINIC_CONFIG.instagramUrl;
            } else {
                el.removeAttribute('target');
                el.href = '#contato';
            }
        });
        document.querySelectorAll('[data-clinic-facebook]').forEach((el) => {
            if (CLINIC_CONFIG.facebookUrl) {
                el.href = CLINIC_CONFIG.facebookUrl;
            } else {
                el.removeAttribute('target');
                el.href = '#contato';
            }
        });
    };
    applyClinicConfig();

    // Atualiza o ano no rodapé automaticamente
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Toast discreto para confirmações rápidas
    const toastEl = document.getElementById('toast');
    let toastTimer = null;
    const showToast = (msg) => {
        if (!toastEl) return;
        clearTimeout(toastTimer);
        toastEl.textContent = msg;
        toastEl.hidden = false;
        requestAnimationFrame(() => toastEl.classList.add('is-visible'));
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('is-visible');
            setTimeout(() => { toastEl.hidden = true; }, 260);
        }, 3200);
    };

    // ================= SCROLL: progresso, header e voltar ao topo =================
    const header = document.getElementById('siteHeader');
    const progressBar = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');

    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            if (progressBar && max > 0) {
                progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
            }
            if (header) header.classList.toggle('is-scrolled', y > 18);
            if (backToTop) backToTop.hidden = y < 480;
            ticking = false;
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    backToTop?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ================= MENU MOBILE DRAWER =================
    const menuToggle = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileDrawer');
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const drawerClose = document.getElementById('drawerClose');

    const setDrawer = (open) => {
        if (!drawer || !drawerBackdrop || !menuToggle) return;
        menuToggle.setAttribute('aria-expanded', String(open));
        drawer.setAttribute('aria-hidden', String(!open));
        document.body.style.overflow = open ? 'hidden' : '';

        if (open) {
            drawerBackdrop.hidden = false;
            requestAnimationFrame(() => {
                drawer.classList.add('is-open');
                drawerBackdrop.classList.add('is-open');
            });
            drawerClose?.focus();
        } else {
            drawer.classList.remove('is-open');
            drawerBackdrop.classList.remove('is-open');
            setTimeout(() => { drawerBackdrop.hidden = true; }, 260);
        }
    };

    menuToggle?.addEventListener('click', () => {
        const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
        setDrawer(!isOpen);
    });
    drawerClose?.addEventListener('click', () => { setDrawer(false); menuToggle?.focus(); });
    drawerBackdrop?.addEventListener('click', () => setDrawer(false));
    drawer?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
            setDrawer(false);
            menuToggle?.focus();
        }
    });

    // ================= SCROLLSPY + REVEAL SUAVE =================
    const navLinks = [...document.querySelectorAll('.nav-link')];
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = `#${entry.target.id}`;
                navLinks.forEach((link) => {
                    link.classList.toggle('is-active', link.getAttribute('href') === id);
                });
            });
        }, { rootMargin: '-38% 0px -52% 0px' });
        sections.forEach((sec) => spy.observe(sec));

        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.12 });
        document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
    } else {
        document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    }

    // ================= MARCOS DA FALA POR IDADE (ABAS ACESSÍVEIS) =================
    const milestoneTabs = [...document.querySelectorAll('.milestone-tab')];
    const activateMilestoneTab = (tab, moveFocus = false) => {
        milestoneTabs.forEach((t) => {
            const isTarget = t === tab;
            t.classList.toggle('is-active', isTarget);
            t.setAttribute('aria-selected', String(isTarget));
            t.tabIndex = isTarget ? 0 : -1;
            const panel = document.getElementById(t.getAttribute('aria-controls'));
            if (panel) panel.hidden = !isTarget;
        });
        if (moveFocus) tab.focus();
    };

    milestoneTabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => activateMilestoneTab(tab));
        tab.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                activateMilestoneTab(milestoneTabs[(idx + 1) % milestoneTabs.length], true);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                activateMilestoneTab(milestoneTabs[(idx - 1 + milestoneTabs.length) % milestoneTabs.length], true);
            }
        });
    });

    const msgField = document.getElementById('mensagem');
    const nameField = document.getElementById('nome');
    const serviceField = document.getElementById('servico');

    document.querySelectorAll('[data-age-contact]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const age = btn.dataset.ageContact;
            if (serviceField) serviceField.value = 'Avaliação de Fala e Linguagem';
            if (msgField) {
                msgField.value = `Tenho uma dúvida sobre o desenvolvimento da fala do meu filho (faixa de ${age}). Gostaria de agendar uma avaliação.`;
            }
            document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => nameField?.focus(), 450);
            showToast(`Faixa "${age}" preenchida no formulário!`);
        });
    });

    // ================= CHECKLIST INTERATIVO DE SINAIS =================
    const signalChips = [...document.querySelectorAll('.signal-chip')];
    const signalsTitle = document.getElementById('signalsResultTitle');
    const signalsText = document.getElementById('signalsResultText');
    const signalsWaBtn = document.getElementById('signalsWhatsappBtn');
    const signalsFormBtn = document.getElementById('signalsUseFormBtn');

    const getSelectedSignals = () =>
        signalChips
            .filter((chip) => chip.getAttribute('aria-pressed') === 'true')
            .map((chip) => chip.dataset.signal);

    const updateSignalsFeedback = () => {
        const selected = getSelectedSignals();
        if (!selected.length) {
            signalsTitle.textContent = 'Toque em um ou mais sinais acima para receber uma orientação';
            signalsText.textContent = 'Quanto mais cedo a avaliação começa, mais leve e natural é o desenvolvimento da criança.';
            signalsWaBtn.href = buildWhatsappUrl('Olá! Gostaria de conversar sobre uma avaliação infantil na FonoKids.');
            signalsFormBtn.hidden = true;
            return;
        }

        const plural = selected.length === 1 ? '1 sinal observado' : `${selected.length} sinais observados`;
        signalsTitle.textContent = `${plural}: vale a pena agendar uma avaliação lúdica!`;
        signalsText.textContent = 'Uma conversa inicial com a Dra. Luiza Jacinto já traz tranquilidade e mostra os melhores caminhos para ajudar seu filho no ritmo dele.';
        const waMessage = `Olá, FonoKids! Observei no meu filho: ${selected.join('; ')}. Gostaria de agendar uma avaliação.`;
        signalsWaBtn.href = buildWhatsappUrl(waMessage);
        signalsFormBtn.hidden = false;
    };

    signalChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const pressed = chip.getAttribute('aria-pressed') === 'true';
            chip.setAttribute('aria-pressed', String(!pressed));
            updateSignalsFeedback();
        });
    });

    signalsFormBtn?.addEventListener('click', () => {
        const selected = getSelectedSignals();
        if (msgField && selected.length) {
            msgField.value = `Observei no meu filho: ${selected.join('; ')}. Gostaria de agendar uma avaliação.`;
        }
        document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => nameField?.focus(), 450);
        showToast('Sinais preenchidos no formulário!');
    });

    // ================= PRÉ-SELEÇÃO DE SERVIÇO PELO CARD =================
    document.querySelectorAll('[data-pick-service]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const serviceName = btn.dataset.pickService;
            if (serviceField) serviceField.value = serviceName;
            document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => nameField?.focus(), 450);
            showToast(`Serviço "${serviceName}" selecionado.`);
        });
    });

    // ================= FAQ ACORDEÃO =================
    document.querySelectorAll('.faq-trigger').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const item = trigger.closest('.faq-item');
            const panel = item?.querySelector('.faq-panel');
            const expanded = trigger.getAttribute('aria-expanded') === 'true';

            document.querySelectorAll('.faq-item.is-open').forEach((openItem) => {
                if (openItem === item) return;
                openItem.classList.remove('is-open');
                openItem.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
                const openPanel = openItem.querySelector('.faq-panel');
                if (openPanel) openPanel.hidden = true;
            });

            trigger.setAttribute('aria-expanded', String(!expanded));
            item?.classList.toggle('is-open', !expanded);
            if (panel) panel.hidden = expanded;
        });
    });

    // ================= COPIAR E-MAIL =================
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    copyEmailBtn?.addEventListener('click', async () => {
        const value = CLINIC_CONFIG.email;
        try {
            await navigator.clipboard.writeText(value);
            copyEmailBtn.textContent = 'Copiado ✓';
            showToast('E-mail copiado!');
            setTimeout(() => { copyEmailBtn.textContent = 'Copiar'; }, 2400);
        } catch {
            showToast(`E-mail: ${value}`);
        }
    });

    // ================= MÁSCARA DE TELEFONE =================
    const phoneField = document.getElementById('telefone');
    phoneField?.addEventListener('input', () => {
        const digits = phoneField.value.replace(/\D/g, '').slice(0, 11);
        if (digits.length <= 2) {
            phoneField.value = digits.length ? `(${digits}` : '';
        } else if (digits.length <= 6) {
            phoneField.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        } else if (digits.length <= 10) {
            phoneField.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
        } else {
            phoneField.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
        }
    });

    // ================= FORMULÁRIO DE CONTATO -> WHATSAPP =================
    const contactForm = document.getElementById('contactForm');
    const formFeedback = document.getElementById('formFeedback');

    contactForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        const nome = nameField?.value.trim() || '';
        const telefone = phoneField?.value.trim() || '';
        const email = document.getElementById('email')?.value.trim() || '';
        const servico = serviceField?.value.trim() || 'Avaliação infantil';
        const mensagem = msgField?.value.trim() || '';

        if (!nome || telefone.replace(/\D/g, '').length < 10 || !mensagem) {
            if (formFeedback) {
                formFeedback.textContent = 'Preencha seu nome, um telefone/WhatsApp válido e a mensagem para continuar.';
                formFeedback.className = 'form-feedback is-error';
                formFeedback.hidden = false;
            }
            return;
        }

        const lines = [
            'Olá, FonoKids! Vim pelo site.',
            `Responsável: ${nome}`,
            `Telefone: ${telefone}`,
            email ? `E-mail: ${email}` : null,
            `Interesse: ${servico}`,
            `Mensagem: ${mensagem}`,
        ].filter(Boolean);

        const url = buildWhatsappUrl(lines.join('\n'));
        window.open(url, '_blank', 'noopener');

        if (formFeedback) {
            formFeedback.textContent = `Mensagem preparada! Conclua o envio na janela do WhatsApp ou escreva para ${CLINIC_CONFIG.email}.`;
            formFeedback.className = 'form-feedback is-success';
            formFeedback.hidden = false;
        }
        showToast('Abrindo WhatsApp com sua mensagem pronta!');
    });
})();
