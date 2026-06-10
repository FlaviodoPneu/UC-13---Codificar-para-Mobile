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
  
  // Estados para controlar a modal/alerta de confirmação
  const [mostrarAlerta, setMostrarAlerta] = useState(false);
  const [produtoParaRemover, setProdutoParaRemover] = useState<number | null>(null);

  const service = new ProdutoService();

  useIonViewWillEnter(() => {
    carregarProdutos();
  });

  async function carregarProdutos() {
    const produtosCarregados = await service.listar();
    setProdutos(produtosCarregados);
  }
  
  // Função que abre a modal e guarda o ID do produto para remoção
  function confirmarRemocao(id: number) {
    setProdutoParaRemover(id);
    setMostrarAlerta(true);
  }

  // A função de remover pega o ID salvo no estado
  async function removerProduto() {
    if (produtoParaRemover !== null) {
      await service.remover(produtoParaRemover);
      carregarProdutos();
      setProdutoParaRemover(null);
    }
  }

  // Navega para a página de cadastro vazia (Novo Produto)
  function navegarParaCadastro(){
    history.push('/cadastro');
  }

  // Navega para a página de edição enviando o ID do produto
  function editarProduto(id: number) {
    // Atenção: Certifique-se de que essa rota existe no seu arquivo de rotas (ex: App.tsx)
    history.push(`/editar/${id}`);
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
                  
                  {/* Botão visível de Editar */}
                  <IonButton color="primary" slot="end" onClick={() => editarProduto(produto.id)}>
                    Editar
                  </IonButton>

                  {/* Botão visível de Remover */}
                  <IonButton color="danger" slot="end" onClick={() => confirmarRemocao(produto.id)}>
                    Remover
                  </IonButton>
                </IonItem>              
                
                <IonItemOptions side="end"> 
                  {/* Opção de Editar ao arrastar */}
                  <IonItemOption color="primary" onClick={() => editarProduto(produto.id)}>
                    Editar
                  </IonItemOption>

                  {/* Opção de Remover ao arrastar */}
                  <IonItemOption color="danger" onClick={() => confirmarRemocao(produto.id)}>
                    Remover
                  </IonItemOption>
                </IonItemOptions>
                
              </IonItemSliding>
            );
          })}          
        </IonList>

        {/* Componente do Alerta (Modal de confirmação) */}
        <IonAlert
          isOpen={mostrarAlerta}
          onDidDismiss={() => setMostrarAlerta(false)}
          header="Atenção"
          message="Deseja remover mesmo este produto?"
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel',
              handler: () => {
                setProdutoParaRemover(null);
              },
            },
            {
              text: 'Remover',
              role: 'confirm',
              handler: () => {
                removerProduto();
              },
            },
          ]}
        />

      </IonContent>
    </IonPage>
  );
};

export default Home;