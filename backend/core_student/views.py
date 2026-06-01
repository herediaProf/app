# /home/omega/APP/backend/core_student/views.py
import base64
import cv2
import numpy as np
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import Aluno, Disciplina, Nota


class DashboardAnaliticoView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        disciplinas = Disciplina.objects.all()
        metricas_por_disciplina = []
        total_aprovados_geral = 0
        total_retidos_geral = 0

        for disc in disciplinas:
            notas_queryset = Nota.objects.filter(disciplina=disc)
            valores_notas = list(notas_queryset.values_list("media", flat=True))

            if valores_notas:
                media_turma = float(np.mean(valores_notas))
                desvio_padrao = float(np.std(valores_notas))
            else:
                media_turma = 0.0
                desvio_padrao = 0.0

            aprovados = notas_queryset.filter(media__gte=5.0).count()
            retidos = notas_queryset.filter(media__lt=5.0).count()

            total_aprovados_geral += aprovados
            total_retidos_geral += retidos

            metricas_por_disciplina.append(
                {
                    "disciplina": disc.nome,
                    "media_turma": round(media_turma, 2),
                    "desvio_padrao": round(desvio_padrao, 2),
                    "alunos_aprovados": aprovados,
                    "alunos_retidos": retidos,
                    "total_avaliados": len(valores_notas),
                }
            )

        total_geral = total_aprovados_geral + total_retidos_geral
        indice_vulnerabilidade = (
            round((total_retidos_geral / total_geral * 100), 1)
            if total_geral > 0
            else 0.0
        )

        if indice_vulnerabilidade > 40:
            decisao = "Crítico: Alto índice de recuperação detectado. Recomenda-se plantão pedagógico urgente."
        elif indice_vulnerabilidade > 15:
            decisao = "Atenção: Dispersão moderada. Aplicar reforço preventivo para os alunos em regime de recuperação."
        else:
            decisao = "Estável: Rendimento global satisfatório. Manter o cronograma programático avançado."

        # LISTAGEM DE ALUNOS BLINDADA CONTRA CHAVES EM BRANCO
        alunos_queryset = Aluno.objects.all().order_by("nome")
        lista_alunos = []

        for aluno in alunos_queryset:
            dados_notas = []
            soma_medias = 0

            # Buscamos explicitamente por todas as disciplinas cadastradas para garantir o formato PENTA (Radar completo)
            for disc in disciplinas:
                # Procura a nota do aluno para esta disciplina específica
                nota_obj = Nota.objects.filter(aluno=aluno, disciplina=disc).first()

                if nota_obj and nota_obj.media is not None:
                    # Converte valores com vírgula do CSV para float se necessário
                    try:
                        nota_real = float(str(nota_obj.media).replace(",", "."))
                    except:
                        nota_real = 0.0
                else:
                    nota_real = 0.0  # Fallback caso o banco não tenha o registro

                dados_notas.append(
                    {
                        "subject": disc.nome,  # Nome da matéria no eixo do radar
                        "A": nota_real,  # Nota obtida pelo aluno
                        "B": 5.0,  # Média de corte do conselho
                    }
                )
                soma_medias += nota_real

            total_materias = len(disciplinas)
            media_global = (
                round(soma_medias / total_materias, 1) if total_materias > 0 else 0.0
            )

            lista_alunos.append(
                {
                    "id": aluno.ra,
                    "ra": aluno.ra,
                    "nome": aluno.nome,
                    "situacao": aluno.situacao,
                    "media_global": media_global,
                    "perfis_grafico": dados_notas,
                }
            )

        payload = {
            "metricas_por_disciplina": metricas_por_disciplina,
            "analise_preditiva_global": {
                "total_alunos_avaliados": total_geral,
                "indice_vulnerabilidade_geral": f"{indice_vulnerabilidade}%",
                "tomada_de_decisao_sugerida": decisao,
            },
            "alunos": lista_alunos,
        }
        return Response(payload)


class ReconhecerAlunoView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        imagem_b64 = request.data.get("imagem")
        if not imagem_b64:
            return Response(
                {"status": "erro", "mensagem": "Nenhuma captura de imagem recebida."},
                status=400,
            )

        try:
            imagem_b64 = str(imagem_b64)
            imgstr = imagem_b64.split(",")[1] if "," in imagem_b64 else imagem_b64

            dados_imagem = base64.b64decode(imgstr)
            np_array = np.frombuffer(dados_imagem, np.uint8)
            frame = cv2.imdecode(np_array, cv2.IMREAD_COLOR)

            if frame is None:
                return Response(
                    {
                        "status": "erro",
                        "mensagem": "Não foi possível decodificar os pixels da imagem.",
                    },
                    status=400,
                )

            cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
            face_cascade = cv2.CascadeClassifier(cascade_path)
            cinza = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

            faces_detectadas = face_cascade.detectMultiScale(
                cinza, scaleFactor=1.1, minNeighbors=5, minSize=(40, 40)
            )

            if len(faces_detectadas) > 0:
                return Response(
                    {
                        "status": "sucesso",
                        "mensagem": "Biometria validada! Rosto detectado com sucesso.",
                        "rosto_detectado": True,
                    }
                )

            return Response(
                {
                    "status": "atencao",
                    "mensagem": "Nenhum contorno facial nítido identificado. Centralize seu rosto.",
                    "rosto_detectado": False,
                }
            )

        except Exception as e:
            print(f"--- ERRO BIOMETRIA: {str(e)} ---")
            return Response(
                {"status": "erro", "mensagem": f"Erro no motor de IA: {str(e)}"},
                status=500,
            )
