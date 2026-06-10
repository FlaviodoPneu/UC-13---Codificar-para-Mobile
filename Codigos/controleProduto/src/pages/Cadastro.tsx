import React, { useState } from 'react';
import { 
  IonContent, 
  IonHeader, 
  IonPage, 
  IonTitle, 
  IonToolbar, 
  IonButton, 
  IonList, 
  IonLabel, 
  IonItem, 
  useIonViewWillEnter, 
  IonItemSliding, 
  IonItemOption, 
  IonItemOptions,
  IonAlert 
} from '@ionic/react';
import { ProdutoService } from '../service/ProdutoService';
import { useHistory } from 'react-router';

const Home: React.FC = () => {
  const history = useHistory();

  const [produtos, setProdutos] = useState<any[]>([]);
  
  // Estados para a modal de REMOVER
  const [mostrarAlertaRemover, setMostrarAlertaRemover] = useState(false);
  const [produtoParaRemover, setProdutoParaRemover] = useState<number | null>(null);

  // Estados para a modal de EDITAR
  const [mostrarAlertaEditar, setMostrarAlertaEditar] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState<any>(null);

  const service = new ProdutoService();

  useIonViewWillEnter(() => {
    carregarProdutos();
  });

  async function carregarProdutos() {
    const produtosCarregados = await service.listar();
    setProdutos(produtosCarregados);
  }
  
  // --- FUNÇÕES DE REMOÇÃO ---
  function confirmarRemocao(id: number) {
    setProdutoParaRemover(id);
    setMostrarAlertaRemover(true);
  }

  async function removerProduto() {
    if (produtoParaRemover !== null) {
      await service.remover(produtoParaRemover);
      carregarProdutos();
      setProdutoParaRemover(null);
    }
  }

  // --- FUNÇÕES DE EDIÇÃO ---
  function abrirEdicao(produto: any) {
    setProdutoEditando(produto);
    setMostrarAlertaEditar(true);
  }

  async function salvarEdicao(dados: any) {
    if (produtoEditando) {
      // Monta o produto atualizado com os textos que vieram da modal
      const produtoAtualizado = {
        ...produtoEditando,
        nome: dados.nome,
        preco: parseFloat(dados.preco),
        estoque: parseInt(dados.estoque, 10)
      };

      // ATENÇÃO: Verifique se o método no seu service se chama 'atualizar' ou 'editar'
      await service.atualizar(produtoAtualizado); 
      
      carregarProdutos(); // Recarrega a lista
      setMostrarAlertaEditar(false);
      setProdutoEditando(null);
    }
  }

  // Navega para a página de cadastro (Novo Produto)
  function navegarParaCadastro(){
    history.push('/cadastro');
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Controle de Estoque</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <h2>Bem-vindo ao Controle de Estoque</h2>

        <IonButton onClick={navegarParaCadastro}> Cadastrar Produto</IonButton>         
        <IonList>
          {produtos.map((produto, index) => {
            const estoque = produto.estoque ?? produto.quantidade ?? 0;
            return (
              <IonItemSliding key={index}>
                
                <IonItem>                  
                  <IonLabel>
                    {produto.nome} - R$ {produto.preco.toFixed(2)} | Estoque: {estoque}               
                  </IonLabel>
                  
                  {/* Botão de Editar agora abre a modal de edição passando o produto inteiro */}
                  <IonButton color="primary" slot="end" onClick={() => abrirEdicao(produto)}>
                    Editar
                  </IonButton>

                  <IonButton color="danger" slot="end" onClick={() => confirmarRemocao(produto.id)}>
                    Remover
                  </IonButton>
                </IonItem>              
                
                <IonItemOptions side="end"> 
                  <IonItemOption color="primary" onClick={() => abrirEdicao(produto)}>
                    Editar
                  </IonItemOption>

                  <IonItemOption color="danger" onClick={() => confirmarRemocao(produto.id)}>
                    Remover
                  </IonItemOption>
                </IonItemOptions>
                
              </IonItemSliding>
            );
          })}          
        </IonList>

        {/* --- MODAL DE CONFIRMAR REMOÇÃO --- */}
        <IonAlert
          isOpen={mostrarAlertaRemover}
          onDidDismiss={() => setMostrarAlertaRemover(false)}
          header="Atenção"
          message="Deseja remover mesmo este produto?"
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel',
              handler: () => setProdutoParaRemover(null),
            },
            {
              text: 'Remover',
              role: 'confirm',
              handler: () => removerProduto(),
            },
          ]}
        />

        {/* --- MODAL DE EDIÇÃO COM CAMPOS DE TEXTO --- */}
        <IonAlert
          isOpen={mostrarAlertaEditar}
          onDidDismiss={() => setMostrarAlertaEditar(false)}
          header="Editar Produto"
          inputs={[
            {
              name: 'nome',
              type: 'text',
              placeholder: 'Nome do Produto',
              value: produtoEditando?.nome, // Carrega o texto atual
            },
            {
              name: 'preco',
              type: 'number',
              placeholder: 'Preço',
              value: produtoEditando?.preco, // Carrega o valor atual
            },
            {
              name: 'estoque',
              type: 'number',
              placeholder: 'Quantidade em Estoque',
              value: produtoEditando?.estoque ?? produtoEditando?.quantidade ?? 0,
            },
          ]}
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel',
              handler: () => setProdutoEditando(null),
            },
            {
              text: 'Salvar',
              role: 'confirm',
              handler: (dados) => salvarEdicao(dados), // Envia os textos digitados
            },
          ]}
        />

      </IonContent>
    </IonPage>
  );
};

export default Home;