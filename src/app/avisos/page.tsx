import Navbar from '@/components/Navbar'

export const metadata = {
  title: 'Avisos e Regras | AngoMa',
  description:
    'Conheça as regras de utilização, políticas de privacidade e recomendações de segurança do AngoMa.',
}

export default function AvisosPage() {
  return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black" style={{ color: '#FF6B00' }}>
            Avisos e Regras de Utilização
          </h1>

          <p className="text-gray-400 mt-2 text-sm">
            AngoMa — Conectando compradores e vendedores da Província de Tete.
          </p>
        </div>

        <div className="space-y-6 text-sm text-gray-300">
          <section className="bg-gray-900 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-2 text-base">
              O que é o AngoMa?
            </h2>

            <p>
              O AngoMa é uma plataforma digital de classificados que permite a
              compra e venda de produtos na Província de Tete, com foco inicial
              no distrito de Angónia. A nossa missão é facilitar a ligação entre
              compradores e vendedores de forma simples, rápida e acessível.
            </p>
          </section>

          <section className="bg-gray-900 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-2 text-base">
              Tipos de Conta
            </h2>

            <ul className="space-y-3">
              <li>
                <span
                  style={{ color: '#FF6B00' }}
                  className="font-semibold"
                >
                  Consumidor
                </span>{' '}
                — Pode pesquisar produtos, visualizar anúncios, adicionar aos
                favoritos, contactar vendedores diretamente pelo WhatsApp,
                avaliar vendedores e denunciar anúncios suspeitos.
              </li>

              <li>
                <span
                  style={{ color: '#FF6B00' }}
                  className="font-semibold"
                >
                  Vendedor
                </span>{' '}
                — Pode publicar anúncios, editar ou remover os seus produtos,
                acompanhar estatísticas básicas e receber avaliações dos
                compradores.
              </li>
            </ul>
          </section>

          <section className="bg-gray-900 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-2 text-base">
              Vendedor Verificado
            </h2>

            <p>
              Alguns vendedores poderão possuir o selo
              <span className="font-semibold text-green-400">
                {' '}
                ✅ Vendedor Verificado
              </span>
              . Este selo é atribuído manualmente pelo administrador após a
              verificação das informações do vendedor, aumentando a confiança
              nas negociações.
            </p>
          </section>

          <section className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-5">
            <h2 className="font-bold text-yellow-400 mb-2 text-base">
              Recomendações de Segurança
            </h2>

            <ul className="space-y-2">
              <li>✔️ Dê preferência a vendedores verificados.</li>

              <li>
                ✔️ Sempre que possível, combine encontros em locais públicos e
                seguros.
              </li>

              <li>
                ✔️ Analise cuidadosamente todas as fotografias e a descrição do
                produto antes de efetuar qualquer negociação.
              </li>

              <li>
                ✔️ Evite pagamentos antecipados a pessoas desconhecidas.
              </li>

              <li>
                ✔️ Em caso de dúvida, solicite mais fotografias ou informações
                ao vendedor.
              </li>

              <li>
                ✔️ Denuncie qualquer comportamento suspeito através da
                plataforma.
              </li>
            </ul>
          </section>

          <section className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5">
            <h2 className="font-bold text-red-400 mb-2 text-base">
              Isenção de Responsabilidade
            </h2>

            <p>
              O AngoMa atua apenas como plataforma de divulgação de anúncios.
              Não participamos nas negociações, pagamentos, entregas ou
              garantias dos produtos anunciados. Toda a responsabilidade pelas
              transações é exclusivamente dos compradores e vendedores.
            </p>
          </section>

          <section className="bg-gray-900 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-2 text-base">
              Privacidade
            </h2>

            <p>
              Os dados fornecidos durante o registo são utilizados apenas para
              identificar os utilizadores e facilitar o contacto entre
              compradores e vendedores. O AngoMa compromete-se a não vender nem
              partilhar informações pessoais com terceiros sem autorização.
            </p>
          </section>

          <section className="bg-gray-900 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-2 text-base">
              Conteúdo Proibido
            </h2>

            <ul className="space-y-2">
              <li>• Produtos ilegais.</li>
              <li>• Produtos roubados.</li>
              <li>• Conteúdo ofensivo ou discriminatório.</li>
              <li>• Anúncios falsos.</li>
              <li>• Spam ou publicidade enganosa.</li>
              <li>• Qualquer conteúdo que viole a legislação moçambicana.</li>
            </ul>
          </section>

          <section className="bg-gray-900 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-2 text-base">
              Suporte
            </h2>

            <p>
              Tem dúvidas, sugestões, pretende denunciar um anúncio ou necessita
              de ajuda com a sua conta? Entre em contacto diretamente com o
              administrador através do WhatsApp.
            </p>

            <a
              href="https://wa.me/258844718388"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 px-6 py-3 rounded-xl font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: '#25D366' }}
            >
              Falar com o Administrador
            </a>
          </section>
        </div>

        <div className="text-center mt-10">
          <a
            href="/"
            className="font-semibold hover:underline"
            style={{ color: '#FF6B00' }}
          >
            ← Voltar à página inicial
          </a>
        </div>
      </div>
    </main>
  )
}