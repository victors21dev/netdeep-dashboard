// React
import { useEffect, useState } from "react";
// Excel
import readXlsxFile, { type Row } from "read-excel-file";
// UI
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
// Icons
import { MousePointerClick, Globe, Computer } from "lucide-react";

// Convsersão para bytes
const converterParaBytes = (valorTexto: any) => {
  if (!valorTexto || typeof valorTexto !== "string") return 0;
  const partes = valorTexto.trim().split(" ");
  const numero = parseFloat(partes[0].replace(",", "."));
  const unidade = partes[1]?.toUpperCase();

  const multiplicadores: Record<string, number> = {
    BYTES: 1,
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024,
  };

  return numero * (multiplicadores[unidade] || 1);
};
// Formatação para bytes
const formatarBytes = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const tamanhos = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + tamanhos[i];
};

function App() {
  // Data
  const [data, setData] = useState({
    rows: [] as Row[],
    title: "",
    subtitle: "",
    size: 0,
    loading: true,
  });

  // Pegando dados da planilha
  useEffect(() => {
    fetch("/NetDeep_Relatorio_01-01-2026_15-01-2026.xlsx")
      .then((res) => {
        if (!res.ok) throw new Error("Arquivo não encontrado");
        return res.blob();
      })
      .then(async (blob) => {
        const rawRows = await readXlsxFile(blob);

        const tituloFormatado = rawRows[0]
          ? rawRows[0].filter((celula) => celula !== null).join(" ")
          : "Relatório sem título";

        const subtituloFormatado = rawRows[0]
          ? rawRows[2].filter((celula) => celula !== null).join(" ")
          : "Relatório sem sub-título";

        const dadosProcessados = rawRows.slice(4).map((linha) => {
          const novaLinha = [...linha];
          novaLinha[2] = converterParaBytes(linha[2]);
          return novaLinha;
        });

        setData({
          rows: dadosProcessados,
          title: tituloFormatado,
          subtitle: subtituloFormatado,
          size: blob.size,
          loading: false,
        });
      })
      .catch((err) => {
        console.error(err.message);
        setData((prev) => ({ ...prev, loading: false }));
      });
  }, []);

  // Função para sufixo
  const formatarQuantidadeSufixo = (valor: number) => {
    if (valor < 1000) return valor.toString();

    const sufixos = [
      { limite: 1e12, sufixo: "Tri" },
      { limite: 1e9, sufixo: "Bi" },
      { limite: 1e6, sufixo: "Mi" },
      { limite: 1e3, sufixo: "mil" },
    ];

    const item = sufixos.find((s) => valor >= s.limite);

    if (item) {
      const valorReduzido = valor / item.limite;
      return (
        new Intl.NumberFormat("pt-BR", {
          maximumFractionDigits: 1,
        }).format(valorReduzido) +
        " " +
        item.sufixo
      );
    }

    return valor.toString();
  };

  // Linhas, Título, Tamanho e boolean loading
  const { rows, title, subtitle, size, loading } = data;

  // CARD - Total de Bytes
  const totalBandaBytes = rows.reduce((acc, linha) => {
    return acc + (Number(linha[2]) || 0);
  }, 0);
  const tamanhoArquivoFormatado = formatarBytes(size);

  // CARD - Total de Acessos
  const totalAcessos = rows.reduce((acc, linha) => {
    return acc + (Number(linha[3]) || 0);
  }, 0);
  const acessosFormatados = formatarQuantidadeSufixo(totalAcessos);

  // CARD - Máquinas
  const ipsUnicos = new Set(rows.map((linha) => linha[0]));
  const totalIpsUnicos = ipsUnicos.size;

  return (
    <div className="container flex flex-col m-auto p-10 gap-4">
      {loading ? (
        <div className="flex items-center gap-2 text-primary animate-pulse">
          <span className="font-medium">Processando relatório...</span>
        </div>
      ) : (
        <main className="flex flex-col gap-6">
          {/* Título */}
          <header className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold text-primary tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Tamanho do arquivo:{" "}
              <span className="font-medium text-foreground">
                {tamanhoArquivoFormatado}
              </span>
            </p>
            <div className="rounded-md border bg-card p-4 text-sm">
              {rows.length} registros processados com sucesso.
            </div>
          </header>
          {/* Section Cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1 */}
            <Card className="border-primary/20 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  <div className="flex items-center gap-2">
                    Total Banda Utilizada
                    <span>
                      <Globe size={18} />
                    </span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {formatarBytes(totalBandaBytes)}
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted-foreground">
                  Soma total de tráfego capturado
                </p>
              </CardFooter>
            </Card>
            {/* 2 */}
            <Card className="border-primary/20 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  <div className="flex items-center gap-2">
                    Total de Acessos (GET){" "}
                    <span>
                      <MousePointerClick size={18} />
                    </span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {acessosFormatados}
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted-foreground">
                  Soma total de requisições em endereços
                </p>
              </CardFooter>
            </Card>
            {/* 3 */}
            <Card className="border-primary/20 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  <div className="flex items-center gap-2">
                    Total de Máquinas usadas{" "}
                    <span>
                      <Computer size={18} />
                    </span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {totalIpsUnicos}
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted-foreground">
                  Soma total por máquinas nesse períodos
                </p>
              </CardFooter>
            </Card>
          </section>
        </main>
      )}
    </div>
  );
}

export default App;
