# /home/omega/APP/backend/importar_dados.py
import os
import django
import pandas as pd
import numpy as np

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from core_student.models import Aluno, Disciplina, Nota


def importar_alunos(caminho_csv):
    if not os.path.exists(caminho_csv):
        print(
            f"\n[ERRO CRÍTICO] Arquivo mestre de alunos não encontrado: {caminho_csv}"
        )
        return False

    print(f"\n[1/5] Lendo arquivo mestre de alunos: {caminho_csv}")
    df = pd.read_csv(caminho_csv, skiprows=6)
    df = df.dropna(subset=["RA", "Nome do Aluno"])

    contador = 0
    for _, row in df.iterrows():
        try:
            ra_limpo = str(int(float(row["RA"]))).strip()
        except ValueError:
            continue

        data_nasc = row["Data de Nascimento"]
        if pd.isna(data_nasc):
            data_formatada = None
        else:
            try:
                data_formatada = pd.to_datetime(data_nasc, format="%d/%m/%Y").date()
            except Exception:
                try:
                    data_formatada = pd.to_datetime(data_nasc).date()
                except Exception:
                    data_formatada = None

        aluno, created = Aluno.objects.update_or_create(
            ra=ra_limpo,
            defaults={
                "dig_ra": str(row["Dig. RA"]).strip(),
                "nome": str(row["Nome do Aluno"]).strip().upper(),
                "data_nascimento": data_formatada,
                "email_microsoft": (
                    row["Email Microsoft"] if pd.notna(row["Email Microsoft"]) else None
                ),
                "email_google": (
                    row["Email Google"] if pd.notna(row["Email Google"]) else None
                ),
                "situacao": (
                    row["Situação do Aluno"]
                    if pd.notna(row["Situação do Aluno"])
                    else "Ativo"
                ),
            },
        )
        if created:
            contador += 1

    print(f"-> {contador} novos alunos importados com sucesso!")
    return True


def importar_notas_materia(caminho_csv, nome_materia):
    if not os.path.exists(caminho_csv):
        print(
            f"\n[AVISO] Arquivo para '{nome_materia}' não encontrado em: {caminho_csv}. Pulando..."
        )
        return

    print(f"\n[*] Processando notas da disciplina: {nome_materia}")
    disciplina, _ = Disciplina.objects.get_or_create(nome=nome_materia)

    df = pd.read_csv(caminho_csv)
    df = df.dropna(subset=["Nome"])

    def extrair_nota(row, termos_chave):
        for col in row.index:
            if any(termo in col.lower() for termo in termos_chave):
                val = str(row[col]).strip()
                if not val or val.lower() == "nan" or val == "":
                    return 0.0
                val = val.replace(",", ".")
                try:
                    return float(val)
                except ValueError:
                    return 0.0
        return 0.0

    sucesso_notas = 0
    for _, row in df.iterrows():
        nome_aluno = str(row["Nome"]).strip().upper()

        aluno = Aluno.objects.filter(nome=nome_aluno).first()
        if not aluno:
            aluno = Aluno.objects.filter(nome__icontains=nome_aluno).first()
            if not aluno:
                continue

        prova = extrair_nota(row, ["prova\n", "prova "])
        trabalho = extrair_nota(row, ["trabalho"])
        atividades = extrair_nota(row, ["atividades"])
        prova_paulista = extrair_nota(row, ["paulista"])

        media = extrair_nota(row, ["média", "media"])
        if media == 0.0 and (prova > 0 or trabalho > 0 or atividades > 0):
            media = round(
                (prova * 0.3)
                + (trabalho * 0.2)
                + (atividades * 0.2)
                + (prova_paulista * 0.3),
                1,
            )

        situacao_disc = (
            str(row["Situação"]).strip()
            if "Situação" in row and pd.notna(row["Situação"])
            else ""
        )
        if not situacao_disc or situacao_disc.lower() == "nan":
            situacao_disc = "Aprovado" if media >= 5.0 else "Retido/Recuperação"

        Nota.objects.update_or_create(
            aluno=aluno,
            disciplina=disciplina,
            defaults={
                "prova": prova,
                "trabalho": trabalho,
                "atividades": atividades,
                "prova_paulista": prova_paulista,
                "media": media,
                "situacao_disciplina": situacao_disc,
            },
        )
        sucesso_notas += 1
    print(f"-> {sucesso_notas} registros de notas salvos para {nome_materia}.")


if __name__ == "__main__":
    # Carrega a lista master de Alunos
    if importar_alunos("Alunos2C - Alunos2C.csv.csv"):

        # Mapeamento com os nomes reais exatos dos arquivos adicionados
        importar_notas_materia(
            "MAPAO_WALKIR_VERGANI_6082_-_DESENVOLVIMENTO_DE_SISTEMAS_-_2ª_SERIE_C_INTEGRAL_9H_ANUAL_CONSELHO_PRIMEIRO_BIMESTRE_17052026_2247 - Carreira.csv",
            "Planejamento de Carreira",
        )
        importar_notas_materia(
            "MAPAO_WALKIR_VERGANI_6082_-_DESENVOLVIMENTO_DE_SISTEMAS_-_2ª_SERIE_C_INTEGRAL_9H_ANUAL_CONSELHO_PRIMEIRO_BIMESTRE_17052026_2247 - lógica.csv",
            "Lógica de Programação",
        )
        importar_notas_materia(
            "MAPAO_WALKIR_VERGANI_6082_-_DESENVOLVIMENTO_DE_SISTEMAS_-_2ª_SERIE_C_INTEGRAL_9H_ANUAL_CONSELHO_PRIMEIRO_BIMESTRE_17052026_2247 - Redes.csv",
            "Redes de Computadores",
        )
        importar_notas_materia(
            "MAPAO_WALKIR_VERGANI_6082_-_DESENVOLVIMENTO_DE_SISTEMAS_-_2ª_SERIE_C_INTEGRAL_9H_ANUAL_CONSELHO_PRIMEIRO_BIMESTRE_17052026_2247 - Ágeis.csv",
            "Metodologias Ágeis",
        )
