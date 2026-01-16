// React
import { useState } from "react";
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
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Button } from "./components/ui/button";
import { Separator } from "./components/ui/separator";
// Icons
import { MousePointerClick, Globe, Computer, UploadCloud } from "lucide-react";

// --- Funções Utilitárias (Fora do Componente) ---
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
const formatarBytes = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const tamanhos = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + tamanhos[i];
};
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
      new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(
        valorReduzido
      ) +
      " " +
      item.sufixo
    );
  }
  return valor.toString();
};
// --- Componente Principal ---
function App() {
  const [data, setData] = useState({
    rows: [] as Row[],
    title: "",
    subtitle: "",
    size: 0,
    loading: false, // Inicializa como false pois aguarda o upload
  });
  // Limpando os dados salvos
  const limparDados = () => {
    setData({
      rows: [],
      title: "",
      subtitle: "",
      size: 0,
      loading: false,
    });
  };
  // Upload do arquivo netdeep - Registros de Navegação Web
  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setData((prev) => ({ ...prev, loading: true }));

    try {
      const rawRows = await readXlsxFile(file);

      const tituloFormatado = rawRows[0]
        ? rawRows[0].filter((celula) => celula !== null).join(" ")
        : "Relatório NetDeep";

      const subtituloFormatado = rawRows[2]
        ? rawRows[2].filter((celula) => celula !== null).join(" ")
        : "Período não identificado";

      const dadosProcessados = rawRows.slice(4).map((linha) => {
        const novaLinha = [...linha];
        novaLinha[2] = converterParaBytes(linha[2]);
        return novaLinha;
      });

      setData({
        rows: dadosProcessados,
        title: tituloFormatado,
        subtitle: subtituloFormatado,
        size: file.size,
        loading: false,
      });
    } catch (err) {
      console.error("Erro ao processar arquivo:", err);
      alert(
        "Erro ao ler o arquivo Excel. Verifique se o formato está correto."
      );
      setData((prev) => ({ ...prev, loading: false }));
    }
  };
  // Linhas, Título, Subtítulo, tamanho e booleano
  const { rows, title, subtitle, size, loading } = data;

  // Cálculos baseados nos dados processados
  const totalBandaBytes = rows.reduce(
    (acc, linha) => acc + (Number(linha[2]) || 0),
    0
  );
  const totalAcessos = rows.reduce(
    (acc, linha) => acc + (Number(linha[3]) || 0),
    0
  );
  const totalIpsUnicos = new Set(rows.map((linha) => linha[0])).size;

  return (
    <div className="container flex flex-col m-auto p-10 gap-8">
      {/* Upload */}
      {!loading && rows.length === 0 && (
        <>
          <header className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold tracking-tight">
                  Bem-vindo! Gere seu dashboard
                </h2>
                <p className="text-sm text-muted-foreground">
                  Relatório do NetDeep por registros de navegação web / consumo
                  de banda por site.
                </p>
              </div>
            </div>
            <Separator className="my-4" />
          </header>
          <section className="flex flex-col gap-3 p-6 border-2 border-dashed rounded-xl bg-muted/30 animate-in fade-in zoom-in duration-300">
            <div className="flex items-center gap-3">
              <UploadCloud className="text-primary" size={24} />
              <Label htmlFor="excel-upload" className="text-lg font-semibold">
                Carregar Novo Relatório
              </Label>
            </div>
            <Input
              id="excel-upload"
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFileUpload}
              className="bg-background cursor-pointer"
            />
            <p className="text-xs text-muted-foreground">
              Selecione o arquivo .xlsx exportado do NetDeep para gerar os
              indicadores.
            </p>
          </section>
        </>
      )}
      {/* Tela de loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-primary animate-pulse">
          <span className="text-xl font-medium">Processando planilha...</span>
        </div>
      )}
      {/* Página do Dashboard */}
      {loading ? (
        ""
      ) : rows.length > 0 ? (
        <main className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Header - Título, subtítulo, informações adicionais + Botão trocar arquivos */}
          <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-extrabold text-primary tracking-tight">
                {title}
              </h1>
              <p className="text-base text-muted-foreground font-medium">
                {subtitle}
              </p>
              <div className="flex gap-4 mt-2">
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-semibold">
                  {formatarBytes(size)} (Arquivo)
                </span>
                <span className="text-xs bg-green-500/10 text-green-600 px-2 py-1 rounded-full font-semibold">
                  {rows.length.toLocaleString()} Registros
                </span>
              </div>
            </div>

            {/* Botão para Trocar Arquivo - Limpa o estado e volta para o upload */}
            <Button
              variant="outline"
              onClick={limparDados}
              className="flex gap-2 border-primary/20 hover:bg-primary/5"
            >
              <UploadCloud size={16} />
              Trocar Arquivo
            </Button>
          </header>

          {/* Cards Estatísticos */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Banda */}
            <Card className="border-primary/20 shadow-sm hover:border-primary/40 transition-colors">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center justify-between">
                  CONSUMO DE BANDA <Globe size={18} className="text-primary" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {formatarBytes(totalBandaBytes)}
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted-foreground italic">
                  Volume total de tráfego de rede
                </p>
              </CardFooter>
            </Card>
            {/* Acessos */}
            <Card className="border-primary/20 shadow-sm hover:border-primary/40 transition-colors">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center justify-between">
                  TOTAL DE ACESSOS{" "}
                  <MousePointerClick size={18} className="text-primary" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {formatarQuantidadeSufixo(totalAcessos)}
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted-foreground italic">
                  Requisições HTTP(S) processadas
                </p>
              </CardFooter>
            </Card>
            {/* IPs */}
            <Card className="border-primary/20 shadow-sm hover:border-primary/40 transition-colors">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center justify-between">
                  DISPOSITIVOS ATIVOS{" "}
                  <Computer size={18} className="text-primary" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {totalIpsUnicos}
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted-foreground italic">
                  Endereços IP únicos detectados
                </p>
              </CardFooter>
            </Card>
          </section>
        </main>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed rounded-xl">
          <p>Nenhum dado carregado. Selecione um arquivo acima para começar.</p>
        </div>
      )}
    </div>
  );
}

export default App;
