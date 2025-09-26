from rest_framework import viewsets,status
from rest_framework.response import Response
from ..serializers import CryptoMinerBreakdownSerializer,BitcoinSerializer
from ..models import CryptoMinerBreakdown,Bitcoin
from django.db import connection,DatabaseError
from rest_framework.views import APIView
from datetime import datetime
from ..utils import read_json_file
import openpyxl
from collections import defaultdict
import re

# Create your views here.
class CryptoMinerViewSet(viewsets.ModelViewSet):
    queryset = CryptoMinerBreakdown.objects.all()
    serializer_class = CryptoMinerBreakdownSerializer


class BitcoinViewSet(viewsets.ModelViewSet):
    queryset = Bitcoin.objects.all()
    serializer_class = BitcoinSerializer

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response({"message": "Deleted successfully"}, status=status.HTTP_200_OK)


class GetRiskFactorData(APIView):
    def get(self, request):
        try:
            # Get the date from query parameters
            input_date = request.GET.get('date')  # Example: ?date=2023-10-01
            print(f'input_date {input_date}')
            # Validate the date
            if not input_date:
                return Response({"message": "Date parameter is required"}, status=status.HTTP_400_BAD_REQUEST)

            try:
                # Convert the input date to a datetime object (for validation)
                parsed_date = datetime.strptime(input_date, '%Y-%m-%d').date()
            except ValueError:
                return Response({"message": "Invalid date format. Use YYYY-MM-DD"}, status=status.HTTP_400_BAD_REQUEST)

            # Define your raw SQL query with a date filter
            query = """
                SELECT * 
                FROM risk_metrics_temp 
                WHERE date::date = %s
            """

            # Use the parsed date as a parameter
            params = [parsed_date]

            # Execute the query
            with connection.cursor() as cursor:
                cursor.execute(query, params)
                columns = [col[0] for col in cursor.description]  # Get column names
                rows = cursor.fetchall()

            # Convert rows to a list of dictionaries
            results = [dict(zip(columns, row)) for row in rows]

            # Return the data as a JSON response
            return Response(results, status=status.HTTP_200_OK)

        except DatabaseError as e:
            # Handle database errors
            return Response({"message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        except Exception:
            # Handle other exceptions
            return Response({"message": "An unexpected error occurred"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class GetVarMetricsData(APIView):
    def get(self, request):
        try:
             # Get the date from query parameters
            input_date = request.GET.get('date')  # Example: ?date=2023-10-01
            
            # Validate the date
            if not input_date:
                return Response({"message": "Date parameter is required"}, status=status.HTTP_400_BAD_REQUEST)
            
            try:
                # Convert the input date to a datetime object (for validation)
                parsed_date = datetime.strptime(input_date, '%Y-%m-%d').date()
            except ValueError:
                return Response({"message": "Invalid date format. Use YYYY-MM-DD"}, status=status.HTTP_400_BAD_REQUEST)

            # Define your raw SQL query with a date filter
            query = """
                SELECT * 
                FROM var_metrics_temp 
                WHERE date::date = %s
            """

            # # Use the parsed date as a parameter
            params = [parsed_date]

            # Execute the query
            with connection.cursor() as cursor:
                cursor.execute(query,params)
                columns = [col[0] for col in cursor.description]  # Get column names
                rows = cursor.fetchall()

            # Convert rows to a list of dictionaries
            results = [dict(zip(columns, row)) for row in rows]

            # Return the data as a JSON response
            return Response(results, status=status.HTTP_200_OK)

        except DatabaseError as e:
            # Handle database errors
            return Response({"message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        except Exception:
            # Handle other exceptions
            return Response({"message": "An unexpected error occurred"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class GetMarketData(APIView):
    def get(self, request):
        try:
            # Get the date from query parameters
            input_date = request.GET.get('date')  # Example: ?date=2023-10-01
            print(f'input_date {input_date}')
            if not input_date:
                return Response({"message": "Date parameter is required"}, status=status.HTTP_400_BAD_REQUEST)

            try:
                # Convert the input date to a datetime object (for validation)
                parsed_date = datetime.strptime(input_date, '%Y-%m-%d').date()
            except ValueError:
                return Response({"message": "Invalid date format. Use YYYY-MM-DD"}, status=status.HTTP_400_BAD_REQUEST)

            # Define SQL query to join tables and retrieve the required fields
            query = """
                SELECT 
                    s.symbol,
                    m.absolute_market_value,
                    m.market_value
                FROM market_values_temp m
                INNER JOIN symbols_temp s ON m.symbol_id = s.id
                WHERE m.date = %s
            """
            print(f'query: {query}')

            params = [parsed_date]

            print(f'Executing Query with params: {params}')
            # Execute the query
            with connection.cursor() as cursor:
                cursor.execute(query, params)
                columns = [col[0] for col in cursor.description]  # Get column names
                rows = cursor.fetchall()
            print(f'rows: {rows}')
            # Convert rows to the required format
            results = [
                {
                    "symbol": row[0],
                    "absolute_market_value": str(row[1]),
                    "market_value": str(row[2])
                } for row in rows
            ]

            return Response(results, status=status.HTTP_200_OK)

        except DatabaseError as e:
            return Response({"message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        except Exception:
            return Response({"message": "An unexpected error occurred"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class GetPositionData(APIView):
    def get(self, request):
        try:
           filePath='C:\\Users\\VaibhavBhagawanMahaj\\Downloads\\positions_data 1.json'
           file_data=read_json_file(filePath)
           print(f'file Data:{file_data}')
           return Response(file_data, status=status.HTTP_200_OK)
        except Exception:
            return Response({"message": "An unexpected error occurred"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class GetPivotData(APIView):
    def get(self, request):
        try:
            file_path = 'C:\\Users\\VaibhavBhagawanMahaj\\Downloads\\pivot_settings_data.json'
            file_data = read_json_file(file_path)
            print(f'File Data: {file_data}')
            return Response(file_data, status=status.HTTP_200_OK)
        except FileNotFoundError:
            return Response({"message": "File not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"message": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        

class GetDataSource(APIView):
    def get(self, request):
        try:
            file_path = 'C:\\Users\\VaibhavBhagawanMahaj\\Documents\\Projects\\RiskHub-Product\\DScolumnList\\DSColumnList.xlsx'
            
            # Load the workbook and sheet
            wb = openpyxl.load_workbook(file_path, data_only=True)
            sheet = wb.active

            # Function to validate column names
            def is_valid_column_name(name):
                return (
                    isinstance(name, str) and
                    name.strip() != "" and
                    re.search(r"[a-zA-Z0-9]", name)  # at least one alphanumeric character
                )

            # Extract and clean column names
            raw_columns = [cell.value for cell in next(sheet.iter_rows(min_row=1, max_row=1))]
            columns = [col.strip() for col in raw_columns if is_valid_column_name(col)]

            # Initialize the data and column samples
            data = []
            column_samples = defaultdict(list)

            # Iterate through rows and collect data
            for row in sheet.iter_rows(min_row=2, values_only=True):
                row_dict = dict(zip(columns, row))
                data.append(row_dict)

                for col, val in row_dict.items():
                    if val is not None:
                        column_samples[col].append(val)

            # Function to infer the type of column values
            def infer_type(values):
                types = set(type(v) for v in values if v is not None)
                if not types:
                    return "unknown"
                if len(types) == 1:
                    t = types.pop()
                    if issubclass(t, int):
                        return "Integer"
                    elif issubclass(t, float):
                        return "Float"
                    elif issubclass(t, bool):
                        return "Boolean"
                    elif issubclass(t, str):
                        return "String"
                    elif "datetime" in str(t).lower():
                        return "Datetime"
                    else:
                        return str(t)
                return "mixed"

            # Infer the types for each column
            column_types = {col: infer_type(samples) for col, samples in column_samples.items()}

            # Return the response with the processed data
            # return Response({
            #     "columns": columns,
            #     "column_types": column_types,
            #     "data": data,
            #     "sheet": sheet.title,
            # })
            return Response(data)


        except Exception as e:
            # Return an error message if something goes wrong
            return Response({"error": str(e)}, status=500)
