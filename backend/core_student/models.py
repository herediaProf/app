from django.db import models


class Aluno(models.Model):
    ra = models.CharField(max_length=20, unique=True, primary_key=True)
    dig_ra = models.CharField(max_length=2)
    nome = models.CharField(max_length=255)
    data_nascimento = models.DateField()
    email_microsoft = models.EmailField(blank=True, null=True)
    email_google = models.EmailField(blank=True, null=True)
    situacao = models.CharField(max_length=50, default="Ativo")
    # Para o DeepFace: Armazena o vetor de características faciais (Embeddings)
    face_embedding = models.JSONField(blank=True, null=True)

    def __str__(self):
        return self.nome


class Disciplina(models.Model):
    nome = models.CharField(max_length=100)  # Ex: Lógica, Redes, Ágeis


class Nota(models.Model):
    aluno = models.ForeignKey(Aluno, on_delete=models.CASCADE)
    disciplina = models.ForeignKey(Disciplina, on_delete=models.CASCADE)
    prova = models.FloatField(default=0.0)
    trabalho = models.FloatField(default=0.0)
    atividades = models.FloatField(default=0.0)
    prova_paulista = models.FloatField(default=0.0)
    media = models.FloatField(default=0.0)
    situacao_disciplina = models.CharField(max_length=50, blank=True, null=True)


class Equipamento(models.Model):
    nome = models.CharField(max_length=100)  # Ex: Notebook Dell, Kit Arduino
    codigo_patrimonio = models.CharField(max_length=50, unique=True)
    disponivel = models.BooleanField(default=True)


class EmprestimoEquipamento(models.Model):
    equipamento = models.ForeignKey(Equipamento, on_delete=models.CASCADE)
    aluno = models.ForeignKey(Aluno, on_delete=models.CASCADE)
    data_retirada = models.DateTimeField(auto_now_add=True)
    data_devolucao = models.DateTimeField(blank=True, null=True)
    # Validação biométrica na retirada e devolução
    autenticado_por_face = models.BooleanField(default=False)
